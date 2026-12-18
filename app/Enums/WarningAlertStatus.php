<?php

namespace App\Enums;

enum WarningAlertStatus: string
{
    case OPEN = 'open';
    case IN_INTERVENTION = 'in_intervention';
    case RESOLVED = 'resolved';

    public function label(): string
    {
        return match ($this) {
            self::OPEN => 'تنبيه مفتوح',
            self::IN_INTERVENTION => 'قيد التدخل الإرشادي',
            self::RESOLVED => 'تمت المعالجة',
        };
    }
}
