<?php

namespace App\Enums;

enum AdminOperationalDomain: string
{
    case STAFF_ATTENDANCE = 'staff_attendance';
    case ADMISSION_STUDENTS = 'admission_students';
    case CORRESPONDENCE_ARCHIVE = 'correspondence_archive';
    case CUSTODY_MAINTENANCE = 'custody_maintenance';
    case DIGITAL_SYSTEMS = 'digital_systems';

    public function label(): string
    {
        return match ($this) {
            self::STAFF_ATTENDANCE => 'شؤون الموظفين والدوام',
            self::ADMISSION_STUDENTS => 'القبول والتسجيل وشؤون الطلاب',
            self::CORRESPONDENCE_ARCHIVE => 'الاتصالات الإدارية والأرشفة',
            self::CUSTODY_MAINTENANCE => 'العهد والصيانة والبيئة المدرسية',
            self::DIGITAL_SYSTEMS => 'الأنظمة الرقمية (نور / فارس / مدرستي)',
        };
    }
}
