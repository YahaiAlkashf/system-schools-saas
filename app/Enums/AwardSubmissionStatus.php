<?php

namespace App\Enums;

enum AwardSubmissionStatus: string
{
    case DRAFT = 'draft';
    case SUBMITTED = 'submitted';
    case UNDER_BLIND_REVIEW = 'under_blind_review';
    case DISCREPANCY_FLAGGED = 'discrepancy_flagged';
    case APPEALED = 'appealed';
    case APPROVED = 'approved';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::SUBMITTED => 'مقدّمة للتحكيم',
            self::UNDER_BLIND_REVIEW => 'قيد التحكيم السري',
            self::DISCREPANCY_FLAGGED => 'تنبيه اختلاف محكمين (≥ 15 نقطة)',
            self::APPEALED => 'قيد مراجعة الاعتراض (MID-J11)',
            self::APPROVED => 'نتيجة معتمدة (MID-AWD)',
        };
    }
}
