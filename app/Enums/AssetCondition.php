<?php

namespace App\Enums;

enum AssetCondition: string
{
    case EXCELLENT = 'excellent';
    case GOOD = 'good';
    case NEEDS_MAINTENANCE = 'needs_maintenance';
    case DAMAGED_RETURN = 'damaged_return';

    public function label(): string
    {
        return match ($this) {
            self::EXCELLENT => 'ممتاز / جديد',
            self::GOOD => 'جيد ويعمل',
            self::NEEDS_MAINTENANCE => 'يحتاج صيانة',
            self::DAMAGED_RETURN => 'تالف / رجيع',
        };
    }
}
