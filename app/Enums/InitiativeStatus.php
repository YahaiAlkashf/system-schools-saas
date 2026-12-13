<?php

namespace App\Enums;

enum InitiativeStatus: string
{
    case PLANNED = 'planned';
    case ACTIVE = 'active';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::PLANNED => 'مخطط لها',
            self::ACTIVE => 'قيد التفعيل',
            self::COMPLETED => 'منجزة وموثقة',
        };
    }
}
