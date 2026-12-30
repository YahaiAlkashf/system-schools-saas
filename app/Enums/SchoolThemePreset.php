<?php

namespace App\Enums;

enum SchoolThemePreset: string
{
    case EMERALD = '#1B5E4B';
    case NAVY = '#1E3A5F';
    case ROYAL_PURPLE = '#7C3AED';
    case HERITAGE_GOLD = '#B45309';
    case OCEAN_BLUE = '#0369A1';

    public function label(): string
    {
        return match ($this) {
            self::EMERALD => 'الأخضر الوزاري الرسمي',
            self::NAVY => 'الكحلي التنفيذي',
            self::ROYAL_PURPLE => 'البنفسجي الملكي (بنات)',
            self::HERITAGE_GOLD => 'الذهبي التراثي',
            self::OCEAN_BLUE => 'الأزرق التعليمي',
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
