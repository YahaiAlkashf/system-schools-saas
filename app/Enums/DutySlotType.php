<?php

namespace App\Enums;

enum DutySlotType: string
{
    case MORNING = 'morning';
    case RECESS = 'recess';
    case RECESS_1 = 'recess_1';
    case RECESS_2 = 'recess_2';
    case PRAYER = 'prayer';
    case DISMISSAL = 'dismissal';
    case ARRIVAL_DISMISSAL = 'arrival_dismissal';

    public function label(): string
    {
        return match ($this) {
            self::MORNING => 'الإشراف الصباحي والاصطفاف',
            self::RECESS => 'إشراف الفسح والساحة',
            self::RECESS_1 => 'إشراف الفسحة الأولى',
            self::RECESS_2 => 'إشراف الفسحة الثانية',
            self::PRAYER => 'إشراف الصلاة والمصلى',
            self::DISMISSAL => 'مناوبة الانصراف والبوابة',
            self::ARRIVAL_DISMISSAL => 'تأمين دخول وخروج الطلاب',
        };
    }

    public function defaultLocation(): string
    {
        return match ($this) {
            self::MORNING => 'الساحة الرئيسية والبوابة',
            self::RECESS, self::RECESS_1 => 'الفناء الداخلي والمقصف (الفسحة 1)',
            self::RECESS_2 => 'الفناء الداخلي والمقصف (الفسحة 2)',
            self::PRAYER => 'المصلى المدرسي ودورات المياه',
            self::DISMISSAL => 'بوابة خروج الطلاب',
            self::ARRIVAL_DISMISSAL => 'البوابة الرئيسية ومواقف الحافلات',
        };
    }
}
