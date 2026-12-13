<?php

namespace App\Enums;

enum WhatsAppMessageType: string
{
    case ABSENCE_LATE = 'absence_late';
    case PERMISSION = 'permission';
    case WAITING_CLASS = 'waiting_class';
    case APPROVAL_ALERT = 'approval_alert';
    case APPOINTMENT = 'appointment';
    case FORM_SIGN_LINK = 'form_sign_link';
    case SELF_UPDATE_LINK = 'self_update_link';
    case GENERAL = 'general';

    public function label(): string
    {
        return match ($this) {
            self::ABSENCE_LATE => 'إشعار غياب / تأخر',
            self::PERMISSION => 'إشعار استئذان طالب',
            self::WAITING_CLASS => 'تكليف حصة انتظار',
            self::APPROVAL_ALERT => 'تنبيه طلب اعتماد',
            self::APPOINTMENT => 'تذكير موعد / اجتماع',
            self::FORM_SIGN_LINK => 'رابط إفادة وتوقيع استمارة',
            self::SELF_UPDATE_LINK => 'رابط تحديث بيانات ذاتي',
            self::GENERAL => 'رسالة عامة',
        };
    }
}
