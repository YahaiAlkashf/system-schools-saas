<?php

namespace App\Enums;

enum SchoolThemePreset: string
{
    case BOYS = '#1B5E4B';
    case LAVENDER = '#7C3AED';
    case GIRLS = '#9D174D';
    case NAVY = '#1E3A5F';
    case HERITAGE_GOLD = '#B45309';

    public function label(): string
    {
        return match ($this) {
            self::BOYS => 'بنين (الأخضر الوزاري)',
            self::LAVENDER => 'خزامى (Lavender)',
            self::GIRLS => 'بنات (الوردي الرسمي)',
            self::NAVY => 'كحلي تنفيذي',
            self::HERITAGE_GOLD => 'ذهبي تراثي',
        };
    }

    /**
     * @return list<array{hex: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'hex' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
