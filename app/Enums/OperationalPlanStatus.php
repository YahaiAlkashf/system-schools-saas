<?php

namespace App\Enums;

enum OperationalPlanStatus: string
{
    case DRAFT = 'draft';
    case APPROVED = 'approved';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::APPROVED => 'معتمدة',
        };
    }
}
