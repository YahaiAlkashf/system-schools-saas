<?php

namespace App\Enums;

enum MemberProfileCategory: string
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
            self::STUDENT => 'طالب',
        };
    }

    public function pluralLabel(): string
    {
        return match ($this) {
            self::TEACHER => 'المعلمون',
            self::VICE_PRINCIPAL => 'الوكلاء',
            self::COUNSELOR => 'الموجهون الطلابيون',
            self::ADMIN_STAFF => 'الإداريون',
            self::STUDENT => 'الطلاب',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $case) => $case->value, self::cases());
    }
}
