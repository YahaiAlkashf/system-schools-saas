<?php

namespace App\Enums;

enum DailyOpsStatus: string
{
    case NORMAL = 'normal';
    case WARNING = 'warning';
    case CRITICAL = 'critical';

    public function label(): string
    {
        return match ($this) {
            self::NORMAL => 'مستقر',
            self::WARNING => 'يتطلب متابعة',
            self::CRITICAL => 'تصعيد حرج للمدير',
        };
    }
}
