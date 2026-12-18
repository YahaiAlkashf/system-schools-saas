<?php

namespace App\Enums;

enum QuduratTrack: string
{
    case QUANTITATIVE = 'quantitative';
    case VERBAL = 'verbal';
    case TAHSILI_MATH = 'tahsili_math';
    case TAHSILI_PHYSICS = 'tahsili_physics';
    case TAHSILI_CHEMISTRY = 'tahsili_chemistry';
    case TAHSILI_BIOLOGY = 'tahsili_biology';

    public function label(): string
    {
        return match ($this) {
            self::QUANTITATIVE => 'قدرات — القسم الكمّي',
            self::VERBAL => 'قدرات — القسم اللفظي',
            self::TAHSILI_MATH => 'تحصيلي — الرياضيات',
            self::TAHSILI_PHYSICS => 'تحصيلي — الفيزياء',
            self::TAHSILI_CHEMISTRY => 'تحصيلي — الكيمياء',
            self::TAHSILI_BIOLOGY => 'تحصيلي — الأحياء',
        };
    }
}
