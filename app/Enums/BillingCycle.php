<?php

namespace App\Enums;

enum BillingCycle: string
{
    case MONTHLY = 'monthly';
    case SEMI_ANNUAL = 'semi_annual';
    case ANNUAL = 'annual';

    public function label(): string
    {
        return match ($this) {
            self::MONTHLY => 'شهري',
            self::SEMI_ANNUAL => 'نصف سنوي (6 أشهر)',
            self::ANNUAL => 'سنوي (12 شهراً)',
        };
    }
}
