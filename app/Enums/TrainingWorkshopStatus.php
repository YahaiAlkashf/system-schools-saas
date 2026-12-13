<?php

namespace App\Enums;

enum TrainingWorkshopStatus: string
{
    case UPCOMING = 'upcoming';
    case ONGOING = 'ongoing';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::UPCOMING => 'قادم',
            self::ONGOING => 'جارٍ التنفيذ',
            self::COMPLETED => 'مكتمل',
            self::CANCELLED => 'ملغي',
        };
    }
}
