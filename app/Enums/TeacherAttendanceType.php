<?php

namespace App\Enums;

/**
 * نوع تسجيل حالة المعلم اليومية: غياب كامل أو تأخر عن الحصة.
 */
enum TeacherAttendanceType: string
{
    case ABSENCE = 'absence';
    case LATENESS = 'lateness';

    public function label(): string
    {
        return match ($this) {
            self::ABSENCE => 'غياب',
            self::LATENESS => 'تأخر',
        };
    }

    /**
     * Select options in the form [value => label].
     *
     * @return array<string, string>
     */
    public static function options(): array
    {
        $options = [];

        foreach (self::cases() as $type) {
            $options[$type->value] = $type->label();
        }

        return $options;
    }
}
