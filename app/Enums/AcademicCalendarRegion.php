<?php

namespace App\Enums;

enum AcademicCalendarRegion: string
{
    case WEST = 'west';
    case REST = 'rest';

    public function label(): string
    {
        return match ($this) {
            self::WEST => 'مكة المكرمة - المدينة المنورة - جدة - الطائف',
            self::REST => 'بقية الإدارات التعليمية بالمملكة',
        };
    }
}
