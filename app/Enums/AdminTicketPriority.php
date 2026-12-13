<?php

namespace App\Enums;

enum AdminTicketPriority: string
{
    case NORMAL = 'normal';
    case URGENT = 'urgent';
    case EMERGENCY = 'emergency';

    public function label(): string
    {
        return match ($this) {
            self::NORMAL => 'عادي',
            self::URGENT => 'عاجل',
            self::EMERGENCY => 'طارئ وعاجل جداً',
        };
    }
}
