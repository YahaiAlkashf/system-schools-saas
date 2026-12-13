<?php

namespace App\Enums;

enum TimetableSeason: string
{
    case SUMMER = 'summer';
    case WINTER = 'winter';

    public function label(): string
    {
        return match ($this) {
            self::SUMMER => 'الدوام الصيفي',
            self::WINTER => 'الدوام الشتوي',
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function preset(): array
    {
        return match ($this) {
            self::SUMMER => [
                'assembly_time' => '06:45',
                'first_period_time' => '07:00',
                'period_minutes' => 45,
                'break_after_period' => 3,
                'break_minutes' => 25,
                'periods_per_day' => 7,
            ],
            self::WINTER => [
                'assembly_time' => '07:15',
                'first_period_time' => '07:30',
                'period_minutes' => 45,
                'break_after_period' => 3,
                'break_minutes' => 25,
                'periods_per_day' => 7,
            ],
        };
    }
}
