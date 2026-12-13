<?php

namespace App\Enums;

enum ImprovementActionStatus: string
{
    case NOT_STARTED = 'not_started';
    case IN_PROGRESS = 'in_progress';
    case COMPLETED = 'completed';
    case OVERDUE = 'overdue';

    public function label(): string
    {
        return match ($this) {
            self::NOT_STARTED => 'لم يبدأ',
            self::IN_PROGRESS => 'قيد التنفيذ',
            self::COMPLETED => 'مكتمل',
            self::OVERDUE => 'متأخر',
        };
    }
}
