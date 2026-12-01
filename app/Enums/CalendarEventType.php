<?php

namespace App\Enums;

enum CalendarEventType: string
{
    case MILESTONE = 'milestone';
    case HOLIDAY = 'holiday';
    case OCCASION = 'occasion';
    case SCHOOL_EVENT = 'school_event';

    public function label(): string
    {
        return match ($this) {
            self::MILESTONE => 'محطة دراسية',
            self::HOLIDAY => 'إجازة رسمية',
            self::OCCASION => 'مناسبة وطنية / عالمية',
            self::SCHOOL_EVENT => 'فعالية مدرسية',
        };
    }
}
