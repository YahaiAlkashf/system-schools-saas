<?php

namespace App\Enums;

enum RadioThemeCategory: string
{
    case ISLAMIC_VALUES = 'islamic_values';
    case NATIONAL_IDENTITY = 'national_identity';
    case HEALTH_SAFETY = 'health_safety';
    case ACADEMIC_EXCELLENCE = 'academic_excellence';
    case SOCIAL_SKILLS = 'social_skills';
    case SPECIAL_OCCASION = 'special_occasion';

    public function label(): string
    {
        return match ($this) {
            self::ISLAMIC_VALUES => 'القيم الإسلامية والأخلاق',
            self::NATIONAL_IDENTITY => 'الهوية الوطنية والمناسبات',
            self::HEALTH_SAFETY => 'الصحة والأمن والسلامة',
            self::ACADEMIC_EXCELLENCE => 'التفوق والانضباط والتحصيل',
            self::SOCIAL_SKILLS => 'المهارات الاجتماعية والتطوع',
            self::SPECIAL_OCCASION => 'مناسبات وأيام عالمية',
        };
    }
}
