<?php

namespace App\Enums;

enum BudgetCategory: string
{
    case CLEANING = 'cleaning';
    case MAINTENANCE = 'maintenance';
    case EQUIPMENT = 'equipment';
    case SAFETY = 'safety';
    case ACTIVITIES_CANTEEN = 'activities_canteen';
    case EMERGENCY_PETTY = 'emergency_petty';

    public function label(): string
    {
        return match ($this) {
            self::CLEANING => 'بند النظافة والمطهرات',
            self::MAINTENANCE => 'بند الصيانة الدورية والطارئة',
            self::EQUIPMENT => 'بند التجهيزات والمقررات',
            self::SAFETY => 'بند الأمن والسلامة',
            self::ACTIVITIES_CANTEEN => 'بند النشاط الطلابي والمقصف',
            self::EMERGENCY_PETTY => 'بند الطوارئ والمصروفات النثرية',
        };
    }
}
