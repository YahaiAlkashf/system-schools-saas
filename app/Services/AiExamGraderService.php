<?php

namespace App\Services;

use App\Enums\AiBillingScope;
use App\Enums\AiToolType;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use App\Models\SchoolQuestion;
use App\Models\SchoolSmartExam;
use Illuminate\Http\UploadedFile;

class AiExamGraderService
{
    public const BILLING_SCOPE = AiBillingScope::PLATFORM_WITH_SCHOOL_FALLBACK;

    public function __construct(
        private readonly AiGatewayService $gateway,
        private readonly GeminiAiService $gemini
    ) {}

    /**
     * Read a student's exam answer sheet photo using AI Vision and grade it against the exam's answer key.
     *
     * @return array<string, mixed>
     */
    public function gradeFromImage(
        School $school,
        int $userId,
        SchoolSmartExam $exam,
        UploadedFile $imageFile,
        ?AiBillingScope $scopeOverride = null
    ): array {
        $scope = $scopeOverride ?? self::BILLING_SCOPE;
        $quota = $this->gemini->getQuotaSummary($school);
        $route = $this->gateway->resolveRoute($school, $scope, (bool) $quota['exceeded']);

        if (! $route['allowed']) {
            return [
                'ok' => false,
                'status' => $route['error_code'] === 'school_key_required' ? 422 : 429,
                'error_code' => $route['error_code'],
                'message' => $route['error_message'],
                'quota' => $quota,
            ];
        }

        if (empty($route['api_key'])) {
            return [
                'ok' => false,
                'status' => 422,
                'error_code' => 'ai_not_configured',
                'message' => 'تحليل صور أوراق الامتحان يتطلب وجود مفتاح ذكاء اصطناعي مفعّل (في المنصة أو في إعدادات المدرسة).',
                'quota' => $quota,
            ];
        }

        $questionsById = SchoolQuestion::where('school_id', $school->id)
            ->whereIn('id', $exam->question_ids ?? [])
            ->get()
            ->keyBy('id');

        $orderedQuestions = collect($exam->question_ids ?? [])
            ->map(fn ($id) => $questionsById->get($id))
            ->filter()
            ->values();

        if ($orderedQuestions->isEmpty()) {
            return [
                'ok' => false,
                'status' => 422,
                'error_code' => 'no_questions',
                'message' => 'لا توجد أسئلة مرتبطة بهذا الاختبار.',
                'quota' => $quota,
            ];
        }

        $imageBytes = file_get_contents($imageFile->getRealPath());
        $mimeType = $imageFile->getMimeType() ?: 'image/jpeg';
        $base64 = base64_encode((string) $imageBytes);

        $prompt = $this->buildVisionPrompt($exam, $orderedQuestions);
        $aiResult = $this->gateway->completePrompt(
            $route,
            $prompt,
            1500,
            0.1,
            ['mime_type' => $mimeType, 'base64' => $base64]
        );

        if (! $aiResult['ok'] || $aiResult['text'] === '') {
            return [
                'ok' => false,
                'status' => 422,
                'error_code' => 'vision_failed',
                'message' => $aiResult['error'] ?: 'تعذّر قراءة صورة ورقة الامتحان. تأكد من وضوح الصورة ودعم الموديل لتحليل الصور.',
                'quota' => $quota,
            ];
        }

        $parsed = $this->extractJsonObject($aiResult['text']);
        if (! $parsed || ! is_array($parsed['answers'] ?? null)) {
            return [
                'ok' => false,
                'status' => 422,
                'error_code' => 'parse_failed',
                'message' => 'لم يتمكن الذكاء الاصطناعي من استخراج الإجابات بوضوح من الصورة. يرجى رفع صورة أوضح أو استخدام التصحيح اليدوي.',
                'quota' => $quota,
            ];
        }

        // Map extracted answers (by question order 1..N OR question id) & grade deterministically in PHP
        $rawAnswers = $parsed['answers'];
        $mappedAnswers = [];
        $breakdown = [];
        $score = 0.0;
        $maxScore = 0.0;

        foreach ($orderedQuestions as $idx => $q) {
            $order = $idx + 1;
            $maxScore += (float) $q->points;

            $raw = $rawAnswers[(string) $order]
                ?? $rawAnswers[$order]
                ?? $rawAnswers[(string) $q->id]
                ?? $rawAnswers[$q->id]
                ?? null;

            $normalized = $this->normalizeOption($raw);
            $mappedAnswers[(string) $q->id] = $normalized ?? '';

            $isCorrect = $normalized !== null && $normalized === strtoupper((string) $q->correct_option);
            if ($isCorrect) {
                $score += (float) $q->points;
            }

            $breakdown[] = [
                'order' => $order,
                'question_id' => $q->id,
                'detected_answer' => $normalized,
                'correct_option' => strtoupper((string) $q->correct_option),
                'is_correct' => $isCorrect,
                'points' => (float) $q->points,
                'earned_points' => $isCorrect ? (float) $q->points : 0.0,
            ];
        }

        $percentage = $maxScore > 0 ? (int) round(($score / $maxScore) * 100) : 0;
        $passed = $percentage >= 50;
        $detectedName = trim((string) ($parsed['student_name_detected'] ?? ''));
        $confidenceNote = trim((string) ($parsed['confidence_note'] ?? ''));

        $keySource = $route['key_source'] ?? 'platform';

        // Log usage in SchoolAiGeneration for quota tracking
        SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $userId,
            'tool_type' => AiToolType::EXAM_QUESTIONS,
            'title' => "تصحيح ورقة اختبار بالذكاء الاصطناعي ({$exam->exam_code})",
            'prompt_summary' => $detectedName !== '' ? "الطالب: {$detectedName}" : $exam->title,
            'output_text' => "الدرجة: {$score}/{$maxScore} ({$percentage}%)" . ($confidenceNote !== '' ? " — {$confidenceNote}" : ''),
            'tokens_used' => (int) ($aiResult['tokens_used'] ?: 250),
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => $aiResult['provider_mode'],
            'key_source' => $keySource,
            'model_used' => $aiResult['model_used'],
        ]);

        return [
            'ok' => true,
            'status' => 200,
            'student_name_detected' => $detectedName,
            'confidence_note' => $confidenceNote !== ''
                ? $confidenceNote
                : 'تمت قراءة إجابات الطالب من صورة الورقة ومقارنتها بنموذج الإجابة المعتمد.',
            'answers' => $mappedAnswers,
            'breakdown' => $breakdown,
            'score' => $score,
            'max_score' => $maxScore,
            'percentage' => $percentage,
            'passed' => $passed,
            'key_source' => $keySource,
            'provider_mode' => $aiResult['provider_mode'],
            'model_used' => $aiResult['model_used'],
            'quota' => $this->gemini->getQuotaSummary($school),
        ];
    }

    private function buildVisionPrompt(SchoolSmartExam $exam, $orderedQuestions): string
    {
        $qList = $orderedQuestions->map(fn (SchoolQuestion $q, int $idx) => [
            'order' => $idx + 1,
            'question_text' => mb_substr($q->question_text, 0, 140),
            'options' => $q->options,
        ])->values()->all();

        $qJson = json_encode($qList, JSON_UNESCAPED_UNICODE);

        return <<<PROMPT
أنت نظام تصحيح ذكي لأوراق الامتحانات (OMR / أوراق الإجابة المصوّرة).
انظر بدقة إلى صورة ورقة إجابة الطالب المرفقة لهذا الاختبار:
عنوان الاختبار: {$exam->title} ({$exam->subject_name} - {$exam->grade_name})
عدد الأسئلة: {$orderedQuestions->count()}

قائمة الأسئلة بترتيبها من 1 إلى {$orderedQuestions->count()}:
{$qJson}

المطلوب:
1. استخرج اسم الطالب إن كان مكتوباً في أعلى الورقة (أو أرجع نصاً فارغاً "" إن لم يكن واضحاً).
2. لكل سؤال من 1 إلى {$orderedQuestions->count()}، حدد الإجابة التي اختارها/ظلّلها/حوطها الطالب في الصورة: "A" أو "B" أو "C" أو "D" (أو null إذا ترك السؤال فارغاً أو غير واضح).
   - إذا كانت الورقة تستخدم الحروف العربية (أ، ب، ج، د) فحوّلها تلقائياً كالتالي: أ=A، ب=B، ج=C، د=D.
3. أرجع JSON صالح فقط بدون أي نص خارج JSON بالصيغة التالية:
{
  "student_name_detected": "",
  "confidence_note": "ملاحظة قصيرة بالعربية حول وضوح الورقة",
  "answers": {
    "1": "A",
    "2": "B"
  }
}
PROMPT;
    }

    private function normalizeOption(mixed $raw): ?string
    {
        if (! is_string($raw) && ! is_numeric($raw)) {
            return null;
        }

        $val = mb_strtoupper(trim((string) $raw));
        if (in_array($val, ['A', 'B', 'C', 'D'], true)) {
            return $val;
        }

        return match ($val) {
            'أ', 'ا', '1' => 'A',
            'ب', '2' => 'B',
            'ج', '3' => 'C',
            'د', '4' => 'D',
            default => null,
        };
    }

    /**
     * @return array<string, mixed>|null
     */
    private function extractJsonObject(string $raw): ?array
    {
        $trimmed = trim($raw);
        if (preg_match('/```(?:json)?\s*(\{.*\})\s*```/s', $trimmed, $m)) {
            $trimmed = $m[1];
        } elseif (preg_match('/(\{.*\})/s', $trimmed, $m)) {
            $trimmed = $m[1];
        }

        $decoded = json_decode($trimmed, true);

        return is_array($decoded) ? $decoded : null;
    }
}
