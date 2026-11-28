<?php

namespace App\Enums;

enum AssignmentStatus: string
{
    case DRAFT = 'draft';
    case ISSUED = 'issued';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::ISSUED => 'معتمد',
        };
    }
}
