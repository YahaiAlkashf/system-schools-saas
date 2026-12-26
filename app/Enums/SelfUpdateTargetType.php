<?php

namespace App\Enums;

enum SelfUpdateTargetType: string
{
    case TEACHER = 'teacher';
    case VICE_PRINCIPAL = 'vice_principal';
    case COUNSELOR = 'counselor';
    case ADMIN_STAFF = 'admin_staff';
    case STUDENT = 'student';

    public function label(): string
    {
        return match ($this) {
            self::TEACHER => 'معلم',
            self::VICE_PRINCIPAL => 'وكيل مدرسة',
            self::COUNSELOR => 'موجّه طلابي',
            self::ADMIN_STAFF => 'إداري',
            self::STUDENT => 'طالب / ولي أمر',
        };
    }

    public function pluralLabel(): string
    {
        return match ($this) {
            self::TEACHER => 'المعلمون',
            self::VICE_PRINCIPAL => 'الوكلاء',
            self::COUNSELOR => 'الموجّهون',
            self::ADMIN_STAFF => 'الإداريون',
            self::STUDENT => 'الطلاب',
        };
    }

    public function userRole(): ?UserRole
    {
        return match ($this) {
            self::TEACHER => UserRole::TEACHER,
            self::VICE_PRINCIPAL => UserRole::VICE_PRINCIPAL,
            self::COUNSELOR => UserRole::COUNSELOR,
            self::ADMIN_STAFF => UserRole::ADMIN_STAFF,
            self::STUDENT => null,
        };
    }
}
