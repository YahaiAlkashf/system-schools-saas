<?php

namespace App\Enums;

enum SelfUpdateRequestStatus: string
{
    case PENDING = 'pending';
    case SUBMITTED = 'submitted';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'بانتظار تعبئة المستفيد',
            self::SUBMITTED => 'تم الإرسال (بانتظار الاعتماد)',
            self::APPROVED => 'معتمد ومُحدّث',
            self::REJECTED => 'مرفوض',
        };
    }
}
