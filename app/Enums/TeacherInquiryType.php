<?php

namespace App\Enums;

enum TeacherInquiryType: string
{
    case FULL_DAY_ABSENCE = 'full_day_absence';
    case MORNING_LATENESS = 'morning_lateness';
    case CLASS_LATENESS = 'class_lateness';

    public function label(): string
    {
        return match ($this) {
            self::FULL_DAY_ABSENCE => 'غياب يوم كامل',
            self::MORNING_LATENESS => 'تأخر صباحي',
            self::CLASS_LATENESS => 'تأخر / غياب عن حصة',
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
