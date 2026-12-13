<?php

namespace App\Enums;

enum AdminOperationalTaskStatus: string
{
    case IN_PROGRESS = 'in_progress';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::IN_PROGRESS => 'قيد التنفيذ',
            self::COMPLETED => 'مكتمل وموثق',
        };
    }
}
