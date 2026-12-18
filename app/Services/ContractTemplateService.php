<?php

namespace App\Services;

use App\Models\ContractTemplate;
use App\Models\School;
use App\Models\SchoolContract;
use App\Models\SubscriptionPlan;
use Illuminate\Support\Str;

class ContractTemplateService
{
    public const VARIABLES = [
        '{{SCHOOL_NAME}}' => 'اسم المدرسة',
        '{{EDUCATION_TYPE}}' => 'نوع التعليم (حكومي / أهلي / عالمي)',
        '{{STAGE}}' => 'المرحلة التعليمية',
        '{{CITY}}' => 'المدينة / المنطقة',
        '{{PRINCIPAL_NAME}}' => 'اسم مدير المدرسة',
        '{{PRINCIPAL_EMAIL}}' => 'بريد مدير المدرسة',
        '{{PLAN_NAME}}' => 'اسم الباقة',
        '{{BILLING_CYCLE}}' => 'دورة الاشتراك',
        '{{PRICE_BEFORE_DISCOUNT}}' => 'السعر قبل الخصم',
        '{{DISCOUNT_TEXT}}' => 'تفاصيل الخصم',
        '{{NET_AMOUNT}}' => 'الصافي بعد الخصم',
        '{{VAT_RATE}}' => 'نسبة الضريبة %',
        '{{VAT_AMOUNT}}' => 'قيمة الضريبة',
        '{{GROSS_AMOUNT}}' => 'الإجمالي النهائي شامل الضريبة',
        '{{CUSTOM_FEATURES}}' => 'بنود الباقة الإضافية',
        '{{DATE}}' => 'تاريخ تحرير العقد',
    ];

    public static function defaultBody(): string
    {
        return implode("\n\n", [
            'بسم الله الرحمن الرحيم',
            'عقد اشتراك وتقديم خدمات منصة مِدراك التعليمية الذكية',
            'حُرِّر هذا العقد في تاريخ: {{DATE}}',
            "الطرف الأول: إدارة منصة مِدراك السحابية.\nالطرف الثاني: {{SCHOOL_NAME}} (نوع التعليم: {{EDUCATION_TYPE}} — المرحلة: {{STAGE}} — المدينة: {{CITY}})، ويمثلها مدير المدرسة: {{PRINCIPAL_NAME}} ({{PRINCIPAL_EMAIL}}).",
            "البند الأول — الباقة والتكاليف المالية:\nاتفق الطرفان على اشتراك الطرف الثاني في ({{PLAN_NAME}}) بدورة سداد ({{BILLING_CYCLE}}):\n- السعر قبل الخصم: {{PRICE_BEFORE_DISCOUNT}} ر.س\n- الخصم: {{DISCOUNT_TEXT}}\n- الصافي بعد الخصم: {{NET_AMOUNT}} ر.س\n- ضريبة القيمة المضافة ({{VAT_RATE}}%): {{VAT_AMOUNT}} ر.س\n- الإجمالي النهائي المستحق: {{GROSS_AMOUNT}} ر.س",
            "البند الثاني — البنود والمزايا التعاقدية:\n{{CUSTOM_FEATURES}}",
            'البند الثالث — الالتزامات والأحكام العامة:\nيلتزم الطرف الأول بتوفير الخدمة السحابية وصلاحيات الحقائب المحددة في الباقة طوال مدة الاشتراك، مع حماية خصوصية بيانات المدرسة وعدم مشاركتها مع أي طرف ثالث. ويُعدّ التوقيع الإلكتروني أدناه موافقة ملزمة ونهائية على كافة بنود هذا العقد.',
        ]);
    }

    public function getDefaultTemplate(): ContractTemplate
    {
        return ContractTemplate::firstOrCreate(
            ['is_default' => true],
            [
                'name' => 'مسودة العقد الإلكتروني الرسمية',
                'body' => self::defaultBody(),
            ]
        );
    }

    /**
     * Render final frozen Arabic contract text using school & plan snapshot.
     *
     * @param  array<string, mixed>  $planSnapshot
     * @param  array<string, string>  $schoolData
     */
    public function renderBody(string $templateBody, array $schoolData, array $planSnapshot): string
    {
        $discountText = ($planSnapshot['discount_amount'] ?? 0) > 0
            ? number_format((float) $planSnapshot['discount_percent'], 2) . '% (' . number_format((float) $planSnapshot['discount_amount'], 2) . ' ر.س)'
            : 'لا يوجد خصم';

        $featuresList = $planSnapshot['custom_features'] ?? [];
        $featuresText = ! empty($featuresList)
            ? collect($featuresList)->map(fn ($f) => '• ' . $f)->implode("\n")
            : '• تشمل جميع الحقائب والحدود البرمجية المحددة في الباقة.';

        $replacements = [
            '{{SCHOOL_NAME}}' => $schoolData['name'] ?? '',
            '{{EDUCATION_TYPE}}' => $schoolData['education_type_label'] ?? 'حكومي',
            '{{STAGE}}' => $schoolData['stage'] ?? '',
            '{{CITY}}' => $schoolData['city'] ?? '',
            '{{PRINCIPAL_NAME}}' => $schoolData['principal_name'] ?? '',
            '{{PRINCIPAL_EMAIL}}' => $schoolData['principal_email'] ?? '',
            '{{PLAN_NAME}}' => $planSnapshot['name'] ?? '',
            '{{BILLING_CYCLE}}' => $planSnapshot['billing_cycle_label'] ?? '',
            '{{PRICE_BEFORE_DISCOUNT}}' => number_format((float) ($planSnapshot['price_before_discount'] ?? 0), 2),
            '{{DISCOUNT_TEXT}}' => $discountText,
            '{{NET_AMOUNT}}' => number_format((float) ($planSnapshot['net_amount'] ?? 0), 2),
            '{{VAT_RATE}}' => number_format((float) ($planSnapshot['vat_rate'] ?? 0), 2),
            '{{VAT_AMOUNT}}' => number_format((float) ($planSnapshot['vat_amount'] ?? 0), 2),
            '{{GROSS_AMOUNT}}' => number_format((float) ($planSnapshot['gross_amount'] ?? 0), 2),
            '{{CUSTOM_FEATURES}}' => $featuresText,
            '{{DATE}}' => now()->format('Y-m-d'),
        ];

        return strtr($templateBody, $replacements);
    }

    /**
     * Create a frozen SchoolContract snapshot for a school + plan.
     */
    public function createFrozenContract(
        School $school,
        SubscriptionPlan $plan,
        string $principalName,
        string $principalEmail,
        ?string $principalPhone,
        bool $autoActivateOnSign,
        ?int $createdBy = null
    ): SchoolContract {
        $template = $this->getDefaultTemplate();
        $snapshot = PlanPricingCalculator::buildPlanSnapshot($plan, $school);

        $rendered = $this->renderBody($template->body, [
            'name' => $school->name,
            'education_type_label' => $school->educationTypeLabel(),
            'stage' => $school->stage ?? 'مجمع كامل',
            'city' => $school->city ?? 'الرياض',
            'principal_name' => $principalName,
            'principal_email' => $principalEmail,
        ], $snapshot);

        return SchoolContract::create([
            'contract_number' => 'SC-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
            'school_id' => $school->id,
            'subscription_plan_id' => $plan->id,
            'template_id' => $template->id,
            'status' => 'pending_signature',
            'auto_activate_on_sign' => $autoActivateOnSign,
            'education_type' => $school->education_type?->value ?? (string) $school->education_type,
            'education_type_label' => $school->educationTypeLabel(),
            'rendered_body' => $rendered,
            'plan_snapshot' => $snapshot,
            'principal_name' => $principalName,
            'principal_email' => $principalEmail,
            'principal_phone' => $principalPhone,
            'token' => Str::random(48),
            'expires_at' => now()->addDays(14),
            'created_by' => $createdBy,
        ]);
    }
}
