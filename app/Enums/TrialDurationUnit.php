<?php

namespace App\Enums;

use Carbon\Carbon;

enum TrialDurationUnit: string
{
    case HOUR = 'hour';
    case DAY = 'day';
    case WEEK = 'week';
    case MONTH = 'month';

    public function label(): string
    {
        return match ($this) {
            self::HOUR => 'ساعة',
            self::DAY => 'يوم',
            self::WEEK => 'أسبوع',
            self::MONTH => 'شهر',
        };
    }

    public function addTo(Carbon $base, int $value): Carbon
    {
        $val = max(1, $value);

        return match ($this) {
            self::HOUR => $base->copy()->addHours($val),
            self::DAY => $base->copy()->addDays($val),
            self::WEEK => $base->copy()->addWeeks($val),
            self::MONTH => $base->copy()->addMonths($val),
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
