<?php

namespace App\Enums;

enum ResourceBookingStatus: string
{
    case PENDING = 'pending';
    case APPROVED = 'approved';
    case COMPLETED = 'completed';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'قيد الانتظار',
            self::APPROVED => 'معتمد',
            self::COMPLETED => 'منفّذ (بتقرير)',
            self::REJECTED => 'مرفوض',
        };
    }
}
