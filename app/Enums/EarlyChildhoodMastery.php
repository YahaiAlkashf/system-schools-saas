<?php

namespace App\Enums;

enum EarlyChildhoodMastery: string
{
    case MASTERED = 'mastered';
    case DEVELOPING = 'developing';
    case NEEDS_SUPPORT = 'needs_support';

    public function label(): string
    {
        return match ($this) {
            self::MASTERED => 'متقن للمهارة',
            self::DEVELOPING => 'في طور النمو',
            self::NEEDS_SUPPORT => 'يحتاج تهيئة ودعم',
        };
    }
}
