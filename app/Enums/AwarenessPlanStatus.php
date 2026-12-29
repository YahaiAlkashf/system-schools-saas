<?php

namespace App\Enums;

enum AwarenessPlanStatus: string
{
    case SCHEDULED = 'scheduled';
    case IN_PROGRESS = 'in_progress';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::SCHEDULED => 'مجدول',
            self::IN_PROGRESS => 'جاري التنفيذ',
            self::COMPLETED => 'مكتمل',
        };
    }
}
