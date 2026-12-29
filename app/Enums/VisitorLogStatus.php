<?php

namespace App\Enums;

enum VisitorLogStatus: string
{
    case CHECKED_IN = 'checked_in';
    case CHECKED_OUT = 'checked_out';

    public function label(): string
    {
        return match ($this) {
            self::CHECKED_IN => 'داخل المدرسة',
            self::CHECKED_OUT => 'تم الخروج',
        };
    }
}
