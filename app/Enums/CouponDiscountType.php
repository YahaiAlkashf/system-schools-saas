<?php

namespace App\Enums;

enum CouponDiscountType: string
{
    case PERCENTAGE = 'percentage';
    case FIXED = 'fixed';

    public function label(): string
    {
        return match ($this) {
            self::PERCENTAGE => 'نسبة مئوية (%)',
            self::FIXED => 'مبلغ ثابت (ريال)',
        };
    }
}
