<?php

namespace App\Enums;

enum AssetCategory: string
{
    case IT_DEVICES = 'it_devices';
    case FURNITURE = 'furniture';
    case LAB_EQUIPMENT = 'lab_equipment';
    case SAFETY_TOOLS = 'safety_tools';
    case SPORTS_TOOLS = 'sports_tools';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::IT_DEVICES => 'أجهزة حاسب وتقنية',
            self::FURNITURE => 'أثاث مدرسي ومكتبي',
            self::LAB_EQUIPMENT => 'تجهيزات معامل ومختبرات',
            self::SAFETY_TOOLS => 'أدوات أمن وسلامة',
            self::SPORTS_TOOLS => 'أدوات رياضية ونشاط',
            self::OTHER => 'عُهد وأصول أخرى',
        };
    }
}
