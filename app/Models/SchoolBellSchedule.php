<?php

namespace App\Models;

use App\Enums\TimetableSeason;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolBellSchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'season',
        'assembly_time',
        'first_period_time',
        'period_minutes',
        'break_after_period',
        'break_minutes',
        'periods_per_day',
        'periods_json',
        'whatsapp_period_alerts_enabled',
        'whatsapp_alert_minutes_before',
    ];

    protected function casts(): array
    {
        return [
            'season' => TimetableSeason::class,
            'period_minutes' => 'integer',
            'break_after_period' => 'integer',
            'break_minutes' => 'integer',
            'periods_per_day' => 'integer',
            'periods_json' => 'array',
            'whatsapp_period_alerts_enabled' => 'boolean',
            'whatsapp_alert_minutes_before' => 'integer',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Compute sequential start/end times for all periods + break.
     *
     * @return array<int, array{period: int, start: string, end: string, break_after?: array{start: string, end: string}}>
     */
    public static function computePeriods(
        string $firstPeriodTime,
        int $periodMinutes,
        int $breakAfterPeriod,
        int $breakMinutes,
        int $periodsPerDay
    ): array {
        $cursor = Carbon::createFromFormat('H:i', $firstPeriodTime);
        $result = [];

        for ($p = 1; $p <= $periodsPerDay; $p++) {
            $start = $cursor->format('H:i');
            $cursor->addMinutes($periodMinutes);
            $end = $cursor->format('H:i');

            $slot = [
                'period' => $p,
                'start' => $start,
                'end' => $end,
            ];

            if ($p === $breakAfterPeriod && $breakMinutes > 0) {
                $bStart = $cursor->format('H:i');
                $cursor->addMinutes($breakMinutes);
                $bEnd = $cursor->format('H:i');
                $slot['break_after'] = [
                    'start' => $bStart,
                    'end' => $bEnd,
                ];
            }

            $result[] = $slot;
        }

        return $result;
    }

    public static function forSchoolOrDefault(int $schoolId): array
    {
        $record = self::where('school_id', $schoolId)->first();
        if ($record) {
            $periods = $record->periods_json ?: self::computePeriods(
                $record->first_period_time,
                $record->period_minutes,
                $record->break_after_period,
                $record->break_minutes,
                $record->periods_per_day
            );

            return [
                'season' => $record->season->value,
                'season_label' => $record->season->label(),
                'assembly_time' => $record->assembly_time,
                'first_period_time' => $record->first_period_time,
                'period_minutes' => $record->period_minutes,
                'break_after_period' => $record->break_after_period,
                'break_minutes' => $record->break_minutes,
                'periods_per_day' => $record->periods_per_day,
                'periods' => $periods,
                'whatsapp_period_alerts_enabled' => (bool) ($record->whatsapp_period_alerts_enabled ?? false),
                'whatsapp_alert_minutes_before' => (int) ($record->whatsapp_alert_minutes_before ?? 5),
            ];
        }

        $preset = TimetableSeason::SUMMER->preset();

        return [
            'season' => TimetableSeason::SUMMER->value,
            'season_label' => TimetableSeason::SUMMER->label(),
            ...$preset,
            'whatsapp_period_alerts_enabled' => false,
            'whatsapp_alert_minutes_before' => 5,
            'periods' => self::computePeriods(
                $preset['first_period_time'],
                $preset['period_minutes'],
                $preset['break_after_period'],
                $preset['break_minutes'],
                $preset['periods_per_day']
            ),
        ];
    }
}
