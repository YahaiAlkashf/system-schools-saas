<?php

namespace App\Enums;

enum StaffLeaveType: string
{
    case ANNUAL = 'annual';
    case SICK = 'sick';
    case EMERGENCY = 'emergency';
    case MATERNITY = 'maternity';
    case UNPAID = 'unpaid';

    public function label(): string
    {
        return match ($this) {
            self::ANNUAL => 'إجازة اعتيادية',
            self::SICK => 'إجازة مرضية',
            self::EMERGENCY => 'إجازة اضطرارية',
            self::MATERNITY => 'إجازة أمومة / رعاية',
            self::UNPAID => 'إجازة استثنائية (بدون راتب)',
        };
    }
}
