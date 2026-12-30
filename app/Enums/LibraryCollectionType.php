<?php

namespace App\Enums;

enum LibraryCollectionType: string
{
    case EXAM_TEMPLATES_63 = 'exam_templates_63';
    case PRINCIPAL_BAG_1448 = 'principal_bag_1448';
    case GUIDANCE_BAG_299 = 'guidance_bag_299';
    case COMMITTEES_BAG_1448 = 'committees_bag_1448';
    case MOE_OFFICIAL_BAGS_14 = 'moe_official_bags_14';
    case MOE_PPT_TEMPLATES = 'moe_ppt_templates';

    public function label(): string
    {
        return match ($this) {
            self::EXAM_TEMPLATES_63 => 'كليشات ومرايا وقوالب الاختبارات (63 ملفاً)',
            self::PRINCIPAL_BAG_1448 => 'حقيبة المدير والمديرة 1448هـ',
            self::GUIDANCE_BAG_299 => 'حقيبة التوجيه الطلابي الشاملة',
            self::COMMITTEES_BAG_1448 => 'حقيبة اللجان والفرق المدرسية 1448-1449هـ',
            self::MOE_OFFICIAL_BAGS_14 => 'الحقائب المدرسية الرسمية الـ 14 (PDF)',
            self::MOE_PPT_TEMPLATES => 'قوالب وشعارات وزارة التعليم الرسمية',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
