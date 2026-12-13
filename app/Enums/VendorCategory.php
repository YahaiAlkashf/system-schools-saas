<?php

namespace App\Enums;

enum VendorCategory: string
{
    case MAINTENANCE_CLEANING = 'maintenance_cleaning';
    case CANTEEN_CATERING = 'canteen_catering';
    case SECURITY_GUARDS = 'security_guards';
    case SAFETY_FIRE = 'safety_fire';
    case SUPPLIES_TECH = 'supplies_tech';

    public function label(): string
    {
        return match ($this) {
            self::MAINTENANCE_CLEANING => 'صيانة ونظافة',
            self::CANTEEN_CATERING => 'تغذية ومقصف',
            self::SECURITY_GUARDS => 'أمن وحراسات',
            self::SAFETY_FIRE => 'أمن وسلامة وإطفاء',
            self::SUPPLIES_TECH => 'توريدات وتقنية',
        };
    }
}
