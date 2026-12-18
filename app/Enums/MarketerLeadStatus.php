<?php

namespace App\Enums;

enum MarketerLeadStatus: string
{
    case TRIAL = 'trial';
    case SUBSCRIBED = 'subscribed';
    case EXPIRED = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::TRIAL => 'تحت التجربة',
            self::SUBSCRIBED => 'مشتركة',
            self::EXPIRED => 'منتهية',
        };
    }
}
