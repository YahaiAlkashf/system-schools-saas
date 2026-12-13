<?php

namespace App\Enums;

enum IepPlanStatus: string
{
    case ACTIVE = 'active';
    case UNDER_REVIEW = 'under_review';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'نشطة قيد التطبيق',
            self::UNDER_REVIEW => 'تحت المراجعة الدورية',
            self::COMPLETED => 'مكتملة الأهداف',
        };
    }
}
