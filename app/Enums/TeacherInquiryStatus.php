<?php

namespace App\Enums;

enum TeacherInquiryStatus: string
{
    case PENDING_TEACHER = 'pending_teacher';
    case SUBMITTED_BY_TEACHER = 'submitted_by_teacher';
    case FORWARDED_TO_PRINCIPAL = 'forwarded_to_principal';
    case APPROVED_BY_PRINCIPAL = 'approved_by_principal';
    case RETURNED_TO_VP = 'returned_to_vp';

    public function label(): string
    {
        return match ($this) {
            self::PENDING_TEACHER => 'بانتظار رد المعلم',
            self::SUBMITTED_BY_TEACHER => 'تم استلام العذر',
            self::FORWARDED_TO_PRINCIPAL => 'مُحال لاعتماد المدير',
            self::APPROVED_BY_PRINCIPAL => 'معتمد نهائياً',
            self::RETURNED_TO_VP => 'مُعاد للوكيل للتعديل',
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
