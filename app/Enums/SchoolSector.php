<?php

namespace App\Enums;

enum SchoolSector: string
{
    case BOYS = 'boys';
    case GIRLS = 'girls';
    case EARLY_CHILDHOOD = 'early_childhood';

    public function label(): string
    {
        return match ($this) {
            self::BOYS => 'بنين',
            self::GIRLS => 'بنات',
            self::EARLY_CHILDHOOD => 'طفولة مبكرة',
        };
    }

    public function defaultColor(): string
    {
        return match ($this) {
            self::BOYS => '#1B5E4B',
            self::GIRLS => '#7C3AED',
            self::EARLY_CHILDHOOD => '#D97706',
        };
    }
}
