<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'super_admin';
    case PRINCIPAL = 'principal';
    case VICE_PRINCIPAL = 'vice_principal';
    case COUNSELOR = 'counselor';
    case TEACHER = 'teacher';
    case ADMIN_STAFF = 'admin_staff';
    case STUDENT = 'student';

    public function label(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'مدير النظام (Super Admin)',
            self::PRINCIPAL => 'مدير المدرسة (Principal)',
            self::VICE_PRINCIPAL => 'وكيل المدرسة (Vice Principal)',
            self::COUNSELOR => 'المرشد الطلابي (Counselor)',
            self::TEACHER => 'المعلم (Teacher)',
            self::ADMIN_STAFF => 'موظف إداري (Admin Staff)',
            self::STUDENT => 'طالب (Student)',
        };
    }
}