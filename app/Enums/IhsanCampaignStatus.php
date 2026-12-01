<?php

namespace App\Enums;

enum IhsanCampaignStatus: string
{
    case ACTIVE = 'active';
    case PAUSED = 'paused';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'نشطة',
            self::PAUSED => 'متوقفة مؤقتاً',
            self::COMPLETED => 'مكتملة',
        };
    }
}
