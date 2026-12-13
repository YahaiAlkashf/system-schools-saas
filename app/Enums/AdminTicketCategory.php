<?php

namespace App\Enums;

enum AdminTicketCategory: string
{
    case MAINTENANCE = 'maintenance';
    case UTILITIES = 'utilities';
    case TECH_SUPPORT = 'tech_support';
    case SAFETY = 'safety';
    case EDUCATION_DEPT = 'education_dept';

    public function label(): string
    {
        return match ($this) {
            self::MAINTENANCE => 'صيانة مباني وتكييف وكهرباء',
            self::UTILITIES => 'انقطاع خدمات (مياه / اتصالات / إنترنت)',
            self::TECH_SUPPORT => 'الدعم الفني وأنظمة (نور / فارس / مدرستي)',
            self::SAFETY => 'حالة طارئة / أمن وسلامة مدرسية',
            self::EDUCATION_DEPT => 'رفع معاملة إدارية لإدارة التعليم',
        };
    }
}
