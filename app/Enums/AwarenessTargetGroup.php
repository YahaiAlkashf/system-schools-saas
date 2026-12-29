<?php

namespace App\Enums;

enum AwarenessTargetGroup: string
{
    case STUDENTS = 'students';
    case PARENTS = 'parents';
    case STAFF = 'staff';
    case ADMIN_STAFF = 'admin_staff';
    case LEADERSHIP = 'leadership';

    public function label(): string
    {
        return match ($this) {
            self::STUDENTS => 'الطلاب والطالبات',
            self::PARENTS => 'أولياء الأمور',
            self::STAFF => 'الهيئة التعليمية',
            self::ADMIN_STAFF => 'الهيئة الإدارية',
            self::LEADERSHIP => 'القيادة المدرسية',
        };
    }
}
