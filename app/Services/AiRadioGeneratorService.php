<?php

namespace App\Services;

use App\Enums\AiBillingScope;
use App\Enums\AiToolType;
use App\Enums\RadioThemeCategory;
use App\Models\School;
use App\Models\SchoolAiGeneration;

class AiRadioGeneratorService
{
    public const BILLING_SCOPE = AiBillingScope::PLATFORM_WITH_SCHOOL_FALLBACK;

    public function __construct(
        private readonly AiGatewayService $gateway,
        private readonly GeminiAiService $gemini
    ) {}

    /**
     * Generate a complete, structured morning school radio broadcast with segments using AI.
     *
     * @return array<string, mixed>
     */
    public function generate(
        School $school,
        int $userId,
        string $title,
        RadioThemeCategory $category,
        string $description = '',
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

        $cleanTitle = trim($title);
        $cleanDesc = trim($description);
        $prompt = $this->buildPrompt($school->name ?? 'المدرسة', $cleanTitle, $category, $cleanDesc);

        $keySource = $route['key_source'] ?? 'platform';
        $providerMode = 'fallback';
        $modelUsed = $route['model'] ?? null;
        $tokensUsed = 0;
        $parsed = null;

        if (! empty($route['api_key'])) {
            $res = $this->gateway->completePrompt($route, $prompt, 2200, 0.7);
            if ($res['ok'] && $res['text'] !== '') {
                $tokensUsed = (int) $res['tokens_used'];
                $providerMode = $res['provider_mode'];
                $modelUsed = $res['model_used'];
                $parsed = $this->extractJsonObject($res['text']);
            }
        }

        $result = $this->normalizeOrFallback($parsed, $school->name ?? 'المدرسة', $cleanTitle, $category, $cleanDesc);

        SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $userId,
            'tool_type' => AiToolType::SCHOOL_RADIO,
            'title' => $result['title'],
            'prompt_summary' => mb_substr($cleanDesc !== '' ? $cleanDesc : $category->label(), 0, 400),
            'output_text' => $result['description'],
            'tokens_used' => $tokensUsed ?: 200,
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => $providerMode,
            'key_source' => $keySource,
            'model_used' => $modelUsed,
        ]);

        return [
            'ok' => true,
            'status' => 200,
            'title' => $result['title'],
            'description' => $result['description'],
            'segments' => $result['segments'],
            'key_source' => $keySource,
            'provider_mode' => $providerMode,
            'model_used' => $modelUsed,
            'quota' => $this->gemini->getQuotaSummary($school),
        ];
    }

    private function buildPrompt(string $schoolName, string $title, RadioThemeCategory $category, string $description): string
    {
        $topic = $title !== '' ? $title : "إذاعة مدرسية حول {$category->label()}";
        $extra = $description !== '' ? $description : 'إذاعة صباحية تربوية هادفة ومناسبة للطلاب.';

        return <<<PROMPT
أنت مشرف نشاط طلابي ومعد إذاعات مدرسية محترف في المملكة العربية السعودية لصالح ({$schoolName}).
المطلوب إعداد إذاعة مدرسية صباحية متكاملة باللغة العربية الفصحى الميسّرة والجاذبة للطلاب.

العنوان: {$topic}
التصنيف: {$category->label()}
وصف وتفاصيل إضافية من المشرف: {$extra}

أرجع JSON صالح فقط بدون أي نص خارج JSON بالبنية التالية:
{
  "title": "عنوان الإذاعة",
  "description": "وصف مختصر وواضح لأهداف الإذاعة ومحتواها في سطرين",
  "segments": [
    {"title": "المقدمة", "content": "نص المقدمة الترحيبية الكامل...", "student_name": "", "duration_min": 2},
    {"title": "القرآن الكريم", "content": "آية مناسبة للموضوع مع اسم السورة...", "student_name": "", "duration_min": 2},
    {"title": "الحديث الشريف", "content": "حديث نبوي شريف مناسب للموضوع...", "student_name": "", "duration_min": 1},
    {"title": "كلمة الصباح", "content": "كلمة تربوية منظمة ومؤثرة حول الموضوع...", "student_name": "", "duration_min": 3},
    {"title": "هل تعلم", "content": "3 معلومات مفيدة وشيقة مرتبطة بالموضوع...", "student_name": "", "duration_min": 2},
    {"title": "الخاتمة", "content": "خاتمة ودعاء ليوم دراسي مبارك...", "student_name": "", "duration_min": 1}
  ]
}
PROMPT;
    }

    /**
     * @param  array<string, mixed>|null  $parsed
     * @return array{title: string, description: string, segments: array<int, array<string, mixed>>}
     */
    private function normalizeOrFallback(?array $parsed, string $schoolName, string $title, RadioThemeCategory $category, string $description): array
    {
        $finalTitle = is_string($parsed['title'] ?? null) && trim($parsed['title']) !== ''
            ? trim($parsed['title'])
            : ($title !== '' ? $title : "إذاعة صباحية: {$category->label()}");

        $finalDescription = is_string($parsed['description'] ?? null) && trim($parsed['description']) !== ''
            ? trim($parsed['description'])
            : ($description !== '' ? $description : "إذاعة مدرسية صباحية متكاملة حول «{$finalTitle}» ضمن محور {$category->label()}.");

        $segments = [];
        if (is_array($parsed['segments'] ?? null)) {
            foreach ($parsed['segments'] as $seg) {
                if (! is_array($seg)) {
                    continue;
                }
                $sTitle = trim((string) ($seg['title'] ?? ''));
                $sContent = trim((string) ($seg['content'] ?? ''));
                if ($sTitle === '' || $sContent === '') {
                    continue;
                }
                $segments[] = [
                    'title' => mb_substr($sTitle, 0, 120),
                    'content' => mb_substr($sContent, 0, 2000),
                    'student_name' => '',
                    'duration_min' => max(1, min(30, (int) ($seg['duration_min'] ?? 2))),
                ];
            }
        }

        if (count($segments) === 0) {
            $focusText = $description !== '' ? $description : "تعزيز قيم {$category->label()} في نفوس طلاب {$schoolName}.";
            $segments = [
                [
                    'title' => 'المقدمة',
                    'content' => "بسم الله الرحمن الرحيم، الحمد لله رب العالمين والصلاة والسلام على أشرف الأنبياء والمرسلين. سعادة مدير {$schoolName}، معلمينا الأفاضل، زملائي الطلاب، أسعد الله صباحكم بكل خير. يسعدنا أن نقدم لكم إذاعتنا الصباحية اليوم بعنوان «{$finalTitle}».",
                    'student_name' => '',
                    'duration_min' => 2,
                ],
                [
                    'title' => 'القرآن الكريم',
                    'content' => 'خير ما نستهل به يومنا الدراسي آيات عطرة من الذكر الحكيم تتلوها/يتلوها الطالب بصوت خاشع حول القيم والأخلاق والعلم النافع.',
                    'student_name' => '',
                    'duration_min' => 2,
                ],
                [
                    'title' => 'الحديث الشريف',
                    'content' => 'قال رسول الله صلى الله عليه وسلم: «إنما بعثت لأتمم مكارم الأخلاق».',
                    'student_name' => '',
                    'duration_min' => 1,
                ],
                [
                    'title' => 'كلمة الصباح',
                    'content' => "تدور كلمتنا اليوم حول «{$finalTitle}»؛ {$focusText} فلنحرص جميعاً على الالتزام والاجتهاد والعمل بروح الفريق لنرتقي بمدرستنا ووطننا.",
                    'student_name' => '',
                    'duration_min' => 3,
                ],
                [
                    'title' => 'هل تعلم',
                    'content' => "• هل تعلم أن تنظيم الوقت يومياً يرفع التحصيل الدراسي بشكل ملحوظ؟\n• هل تعلم أن المبادرة بالإيجابية والتعاون تصنع بيئة مدرسية محفزة للجميع؟",
                    'student_name' => '',
                    'duration_min' => 2,
                ],
                [
                    'title' => 'الخاتمة',
                    'content' => 'وفي ختام إذاعتنا الصباحية نشكركم على حسن استماعكم، ونسأل الله لنا ولكم يوماً دراسياً حافلاً بالعلم والتوفيق، والسلام عليكم ورحمة الله وبركاته.',
                    'student_name' => '',
                    'duration_min' => 1,
                ],
            ];
        }

        return [
            'title' => $finalTitle,
            'description' => $finalDescription,
            'segments' => $segments,
        ];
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
