<?php

namespace App\Enums;

enum AppLocale: string
{
    case AR = 'ar';
    case EN = 'en';

    public function dir(): string
    {
        return match ($this) {
            self::AR => 'rtl',
            self::EN => 'ltr',
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::AR => 'العربية',
            self::EN => 'English',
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
