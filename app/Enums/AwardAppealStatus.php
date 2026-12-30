<?php

namespace App\Enums;

enum AwardAppealStatus: string
{
    case SUBMITTED = 'submitted';
    case UNDER_REVIEW = 'under_review';
    case ACCEPTED = 'accepted';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::SUBMITTED => 'مُقدّم',
            self::UNDER_REVIEW => 'قيد الدراسة',
            self::ACCEPTED => 'مقبول (إعادة تحكيم)',
            self::REJECTED => 'مرفوض',
        };
    }
}
