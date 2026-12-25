<?php

namespace App\Enums;

enum PlatformNotificationType: string
{
    case APPROVAL_SUBMITTED = 'approval_submitted';
    case APPROVAL_APPROVED = 'approval_approved';
    case APPROVAL_RETURNED = 'approval_returned';
    case ABSENCE_INQUIRY_TEACHER_SUBMITTED = 'absence_inquiry_teacher_submitted';
    case ABSENCE_INQUIRY_FORWARDED = 'absence_inquiry_forwarded';
    case ABSENCE_INQUIRY_APPROVED = 'absence_inquiry_approved';
    case ABSENCE_INQUIRY_RETURNED = 'absence_inquiry_returned';

    public function label(): string
    {
        return match ($this) {
            self::APPROVAL_SUBMITTED => 'طلب اعتماد جديد',
            self::APPROVAL_APPROVED => 'تم اعتماد المعاملة',
            self::APPROVAL_RETURNED => 'إعادة معاملة للتعديل',
            self::ABSENCE_INQUIRY_TEACHER_SUBMITTED => 'رد معلم على استفسار غياب/تأخر',
            self::ABSENCE_INQUIRY_FORWARDED => 'استفسار غياب مرفوع للاعتماد',
            self::ABSENCE_INQUIRY_APPROVED => 'تم اعتماد استفسار الغياب',
            self::ABSENCE_INQUIRY_RETURNED => 'إعادة استفسار غياب للمراجعة',
        };
    }
}
