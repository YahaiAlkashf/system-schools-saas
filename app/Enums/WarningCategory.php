<?php

namespace App\Enums;

enum WarningCategory: string
{
    case ABSENCE_LATE = 'absence_late';
    case LOW_ACHIEVEMENT = 'low_achievement';
    case BEHAVIOR = 'behavior';
    case HEALTH_CONCERN = 'health_concern';
    case COMBINED = 'combined';

    public function label(): string
    {
        return match ($this) {
            self::ABSENCE_LATE => 'غياب وتأخر متكرر',
            self::LOW_ACHIEVEMENT => 'تدنّي التحصيل الدراسي',
            self::BEHAVIOR => 'مؤشر سلوكي وانضباطي',
            self::HEALTH_CONCERN => 'مؤشر صحي (العيادة المدرسية)',
            self::COMBINED => 'خطر مركّب (أكثر من مؤشر)',
        };
    }
}
