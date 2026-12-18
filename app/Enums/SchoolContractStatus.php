<?php

namespace App\Enums;

enum SchoolContractStatus: string
{
    case PENDING_SIGNATURE = 'pending_signature';
    case SIGNED = 'signed';
    case EXPIRED = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::PENDING_SIGNATURE => 'بانتظار التوقيع',
            self::SIGNED => 'موقّع',
            self::EXPIRED => 'منتهي الصلاحية',
        };
    }
}
