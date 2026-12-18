<?php

namespace App\Enums;

enum ProfessionalBagSection: string
{
    case START_OF_YEAR = 'start_of_year';
    case STAFF_DISCIPLINE = 'staff_discipline';
    case PROFESSIONAL_DEV = 'professional_dev';

    public function label(): string
    {
        return match ($this) {
            self::START_OF_YEAR => 'جاهزية بداية العام الدراسي',
            self::STAFF_DISCIPLINE => 'الانضباط الوظيفي والمناوبات',
            self::PROFESSIONAL_DEV => 'خطة التطوير المهني الفردية',
        };
    }
}
