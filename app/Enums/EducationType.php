<?php

namespace App\Enums;

enum EducationType: string
{
    case GOVERNMENT = 'government';
    case PRIVATE = 'private';
    case INTERNATIONAL = 'international';

    public function label(): string
    {
        return match ($this) {
            self::GOVERNMENT => 'حكومي',
            self::PRIVATE => 'أهلي',
            self::INTERNATIONAL => 'عالمي',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $case) => ['value' => $case->value, 'label' => $case->label()],
            self::cases()
        );
    }
}
