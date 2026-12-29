<?php

namespace App\Enums;

enum StaffTypeCode: string
{
    case PR = 'PR'; // مدير / مديرة المدرسة
    case ED = 'ED'; // وكيل الشؤون التعليمية
    case SD = 'SD'; // وكيل شؤون الطلاب
    case AD = 'AD'; // وكيل الشؤون المدرسية
    case T = 'T';   // معلم / معلمة
    case C = 'C';   // موجه / موجهة طلابية
    case A = 'A';   // رائد / رائدة نشاط
    case L = 'L';   // أمين مصادر / محضر مختبر
    case S = 'S';   // معلم تربية خاصة / موهوبين
    case M = 'M';   // منسق التعليم المهني
    case R = 'R';   // سكرتارية / مسجل بيانات
    case G = 'G';   // حارس / خدمات مساندة

    public function label(): string
    {
        return match ($this) {
            self::PR => 'مدير / مديرة المدرسة',
            self::ED => 'وكيل الشؤون التعليمية',
            self::SD => 'وكيل شؤون الطلاب',
            self::AD => 'وكيل الشؤون المدرسية',
            self::T => 'معلم / معلمة',
            self::C => 'موجه / موجهة طلابية',
            self::A => 'رائد / رائدة نشاط',
            self::L => 'أمين مصادر / محضر مختبر',
            self::S => 'معلم تربية خاصة / موهوبين',
            self::M => 'منسق التعليم المهني',
            self::R => 'سكرتارية / مسجل بيانات',
            self::G => 'حارس / أمن مدرسي',
        };
    }

    public function defaultToolkitKey(): SchoolToolkitKey
    {
        return match ($this) {
            self::PR => SchoolToolkitKey::LEADERSHIP,
            self::ED => SchoolToolkitKey::EDUCATIONAL_AFFAIRS,
            self::SD => SchoolToolkitKey::STUDENT_AFFAIRS,
            self::AD => SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES,
            self::T => SchoolToolkitKey::SMART_TEACHER,
            self::C => SchoolToolkitKey::COUNSELING_GUIDANCE,
            self::A => SchoolToolkitKey::ACTIVITIES_MEDIA,
            self::L => SchoolToolkitKey::LABS_DIGITAL_LIBRARY,
            self::S => SchoolToolkitKey::SPECIAL_ED_GIFTED,
            self::M => SchoolToolkitKey::VOCATIONAL_EARLY_CHILDHOOD,
            self::R => SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES,
            self::G => SchoolToolkitKey::SAFETY_SECURITY,
        };
    }

    public function baseUserRole(): UserRole
    {
        return match ($this) {
            self::PR => UserRole::PRINCIPAL,
            self::ED, self::SD, self::AD => UserRole::VICE_PRINCIPAL,
            self::C => UserRole::COUNSELOR,
            self::T, self::A, self::L, self::S, self::M => UserRole::TEACHER,
            self::R => UserRole::ADMIN_STAFF,
            self::G => UserRole::GUARD,
        };
    }

    /**
     * Specialist teacher sub-types that use the Teacher portal with a dedicated toolkit.
     *
     * @return list<self>
     */
    public static function teacherPortalTypes(): array
    {
        return [self::T, self::A, self::L, self::S, self::M];
    }
}
