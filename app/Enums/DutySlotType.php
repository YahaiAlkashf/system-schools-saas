<?php

namespace App\Enums;

enum DutySlotType: string
{
    case MORNING = 'morning';
    case RECESS = 'recess';
    case DISMISSAL = 'dismissal';

    public function label(): string
    {
        return match ($this) {
            self::MORNING => 'الإشراف الصباحي والاصطفاف',
            self::RECESS => 'إشراف الفسح والساحة',
            self::DISMISSAL => 'مناوبة الانصراف والبوابة',
        };
    }

    public function defaultLocation(): string
    {
        return match ($this) {
            self::MORNING => 'الساحة الرئيسية والبوابة',
            self::RECESS => 'الفناء الداخلي والمقصف',
            self::DISMISSAL => 'بوابة خروج الطلاب',
        };
    }
}
