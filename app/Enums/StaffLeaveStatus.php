<?php

namespace App\Enums;

enum StaffLeaveStatus: string
{
    case PENDING = 'pending';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'قيد المراجعة',
            self::APPROVED => 'معتمدة',
            self::REJECTED => 'مرفوضة',
        };
    }
}
