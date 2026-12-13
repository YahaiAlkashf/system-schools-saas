<?php

namespace App\Services;

use App\Enums\AiToolType;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use Illuminate\Support\Facades\Http;
use Throwable;

class GeminiAiService
{
    public function isConfigured(): bool
    {
        return ! empty(config('services.gemini.api_key'));
    }

    /**
     * Resolve monthly AI quota for a school (0 = unlimited).
     */
    public function getQuotaSummary(School $school): array
    {
        $school = School::with('subscriptionPlan')->find($school->id) ?? $school;
        $month = now()->format('Y-m');
        $used = SchoolAiGeneration::where('school_id', $school->id)
            ->where('usage_month', $month)
            ->count();
        $tokensThisMonth = (int) SchoolAiGeneration::where('school_id', $school->id)
            ->where('usage_month', $month)
            ->sum('tokens_used');

        $plan = $school->subscriptionPlan;
        if ($school->ai_monthly_limit_override !== null) {
            $limit = (int) $school->ai_monthly_limit_override;
            $source = 'تخصيص خاص من الإدارة';
        } elseif ($plan !== null) {
            $limit = (int) $plan->ai_monthly_limit;
            $source = $plan->name;
        } elseif ($school->is_trial) {
            $limit = 15;
            $source = 'الباقة التجريبية';
        } else {
            $limit = 100;
            $source = 'الحد الافتراضي للمدرسة';
        }

        $isUnlimited = $limit === 0;
        $remaining = $isUnlimited ? null : max(0, $limit - $used);
        $exceeded = ! $isUnlimited && $used >= $limit;

        return [
            'usage_month' => $month,
            'used' => $used,
            'limit' => $limit,
            'is_unlimited' => $isUnlimited,
            'remaining' => $remaining,
            'exceeded' => $exceeded,
            'tokens_this_month' => $tokensThisMonth,
            'plan_source' => $source,
        ];
    }

    /**
     * Generate educational Arabic content via Gemini API (or structured fallback if unconfigured).
     */
    public function generate(
        School $school,
        int $userId,
        AiToolType $toolType,
        string $title,
        string $details
    ): SchoolAiGeneration {
        $prompt = $this->buildPrompt($school->name ?? 'المدرسة', $toolType, $title, $details);
        $outputText = '';
        $tokensUsed = 0;
        $providerMode = 'fallback';

        if ($this->isConfigured()) {
            $apiKey = config('services.gemini.api_key');
            $model = config('services.gemini.model', 'gemini-2.5-flash');
            $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

            try {
                $response = Http::timeout(45)->post($endpoint, [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [['text' => $prompt]],
                        ],
                    ],
                    'generationConfig' => [
                        'temperature' => 0.7,
                        'maxOutputTokens' => 1500,
                    ],
                ]);

                if ($response->successful()) {
                    $text = $response->json('candidates.0.content.parts.0.text');
                    if (is_string($text) && trim($text) !== '') {
                        $outputText = trim($text);
                        $tokensUsed = (int) ($response->json('usageMetadata.totalTokenCount') ?? 0);
                        $providerMode = 'gemini';
                    }
                }
            } catch (Throwable) {
                // Gracefully fall back below
            }
        }

        if ($outputText === '') {
            $outputText = $this->buildStructuredFallback($school->name ?? 'المدرسة', $toolType, $title, $details);
            $tokensUsed = (int) round(mb_strlen($prompt.$outputText) / 3);
            $providerMode = 'fallback';
        }

        return SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $userId,
            'tool_type' => $toolType,
            'title' => trim($title),
            'prompt_summary' => mb_substr(trim($details), 0, 400),
            'output_text' => $outputText,
            'tokens_used' => $tokensUsed,
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => $providerMode,
        ]);
    }

    private function buildPrompt(string $schoolName, AiToolType $tool, string $title, string $details): string
    {
        $role = "أنت مستشار تربوي وإداري سعودي خبير في أنظمة وزارة التعليم ومعايير هيئة تقويم التعليم والتدريب (ETEC). تعمل لصالح ({$schoolName}). اكتب باللغة العربية الفصحى الرسمية والمنظمة بعناوين ونقاط واضحة.";

        $instruction = match ($tool) {
            AiToolType::SCHOOL_RADIO => "أعدّ نص إذاعة مدرسية صباحية متكاملة بعنوان «{$title}» تشمل: المقدمة، آية قرآنية مناسبة، حديث شريف، كلمة الصباح، فقرة هل تعلم، والخاتمة.",
            AiToolType::LEARNING_LOSS_PLAN => "صمّم خطة علاجية عملية لمعالجة الفاقد التعليمي بعنوان «{$title}» تشمل: تشخيص الفجوة، الأهداف الإجرائية، الاستراتيجيات الصفية، الجدول الزمني (4 أسابيع)، ومؤشرات قياس الأثر.",
            AiToolType::SUPERVISION_VISIT => "أعدّ تقرير وتوصيات زيارة إشرافية صفية بعنوان «{$title}» يشمل: نقاط القوة البارزة، فرص التحسين المقترحة، وخطة التطوير المهني الداعمة للمعلم.",
            AiToolType::OFFICIAL_REPORT => "صُغ تقريراً/خطاباً مدرسياً رسمياً بعنوان «{$title}» بأسلوب رسمي معتمد مع مقدمة وعرض منظم وتوصيات وخاتمة.",
            AiToolType::EXAM_QUESTIONS => "ولّد 5 أسئلة اختيار من متعدد (4 خيارات A/B/C/D) حول «{$title}» مع تحديد مستوى بلوم ومفتاح الإجابة الصحيحة لكل سؤال.",
        };

        return "{$role}\n\nالمطلوب: {$instruction}\n\nالتفاصيل والمعطيات الإضافية:\n{$details}";
    }

    private function buildStructuredFallback(string $schoolName, AiToolType $tool, string $title, string $details): string
    {
        return match ($tool) {
            AiToolType::SCHOOL_RADIO => "بسم الله الرحمن الرحيم\n{$schoolName} — الإذاعة المدرسية الصباحية\nالموضوع: {$title}\n\n1) المقدمة:\nالحمد لله رب العالمين، والصلاة والسلام على أشرف الأنبياء والمرسلين. مديرنا الفاضل، معلمينا الكرام، زملائي الطلاب، أسعد الله صباحكم بكل خير.\n\n2) كلمة الصباح:\nتتمحور إذاعتنا اليوم حول ({$title})؛ {$details}. إن الالتزام بالقيم والاجتهاد اليومي هو الطريق الأمثل للتميز.\n\n3) هل تعلم:\nهل تعلم أن التخطيط المبكر والمواظبة اليومية يضاعفان فرص التفوق الدراسي؟\n\n4) الخاتمة:\nنسأل الله لنا ولكم يوماً دراسياً مباركاً، والسلام عليكم ورحمة الله وبركاته.",
            AiToolType::LEARNING_LOSS_PLAN => "خطة معالجة الفاقد التعليمي — {$schoolName}\nالعنوان: {$title}\n\n• التشخيص والمعطيات: {$details}\n• الأسبوع 1: اختبار تشخيصي وتحديد المهارات الأساسية غير المتقنة.\n• الأسبوع 2: حصص علاجية مركّزة وأوراق عمل متدرجة الصعوبة.\n• الأسبوع 3: تعلم تعاوني وتطبيقات عملية ومراجعة فردية.\n• الأسبوع 4: اختبار بعدي وقياس نسبة التحسن (المستهدف >= 80%).",
            AiToolType::SUPERVISION_VISIT => "تقرير وتوصيات الزيارة الإشرافية — {$schoolName}\nالموضوع: {$title}\n\n• ملخص الملاحظات: {$details}\n• نقاط القوة: التخطيط المنظم للدرس وتفاعل الطلاب الإيجابي.\n• فرص التحسين: تنويع أسئلة التفكير العليا وتوظيف التقويم التكويني.\n• التوصية المهنية: تبادل الزيارات الصفية وحضور ورشة التعلم النشط.",
            AiToolType::EXAM_QUESTIONS => "نموذج أسئلة مقترحة حول: {$title}\nالمعطيات: {$details}\n\n1) سؤال (تذكر): ما المفهوم الأساسي المرتبط بـ {$title}؟ (الإجابة: A)\n2) سؤال (فهم): أي العبارات التالية تفسّر بدقة {$title}؟ (الإجابة: B)\n3) سؤال (تطبيق): عند تطبيق قواعد {$title} في موقف عملي تكون النتيجة... (الإجابة: C)",
            default => "تقرير رسمي — {$schoolName}\nالموضوع: {$title}\n\nسعادة مدير المدرسة / الجهة المعنية،،،\nالسلام عليكم ورحمة الله وبركاته،\n\nإشارة إلى الموضوع أعلاه ({$title})، نفيدكم بالتفاصيل التالية:\n{$details}\n\nالتوصيات:\n1- متابعة التنفيذ وفق الجدول الزمني المعتمد.\n2- توثيق الشواهد الرقمية ورفع تقرير الإنجاز.\n\nوتفضلوا بقبول فائق الاحترام والتقدير.",
        };
    }
}
