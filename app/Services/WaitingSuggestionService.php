<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Carbon\Carbon;

class WaitingSuggestionService
{
    /**
     * Suggest available (free) substitute teachers for an absent teacher's classes on a given date.
     * Free teachers are ranked by fairness: monthly waitings, then daily load, then weekly load.
     *
     * @return array<string, mixed>
     */
    public function suggest(int $schoolId, int $absentTeacherId, string $waitingDate): array
    {
        $date = Carbon::parse($waitingDate);
        // Carbon dayOfWeek: 0=Sunday .. 4=Thursday, 5=Friday, 6=Saturday
        $dayOfWeek = $date->dayOfWeek;

        if ($dayOfWeek > 4) {
            return [
                'day_of_week' => $dayOfWeek,
                'is_weekend' => true,
                'slots' => [],
                'message' => 'التاريخ المحدد يصادف عطلة نهاية الأسبوع (الجمعة أو السبت).',
            ];
        }

        $absentEntries = TimetableEntry::query()
            ->with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $absentTeacherId)
            ->where('day_of_week', $dayOfWeek)
            ->orderBy('period_number')
            ->get();

        $allTeachers = User::query()
            ->with('teacher')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->where('id', '!=', $absentTeacherId)
            ->orderBy('name')
            ->get();

        // Busy teachers per period on this day (regular timetable + already assigned waiting on this date)
        $busyByPeriod = [];
        $dayEntries = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('day_of_week', $dayOfWeek)
            ->whereNotNull('teacher_user_id')
            ->get(['teacher_user_id', 'period_number']);

        $dailyLoad = [];
        foreach ($dayEntries as $de) {
            $busyByPeriod[$de->period_number][$de->teacher_user_id] = true;
            $dailyLoad[$de->teacher_user_id] = ($dailyLoad[$de->teacher_user_id] ?? 0) + 1;
        }

        $existingWaitings = WaitingAssignment::query()
            ->where('school_id', $schoolId)
            ->whereDate('waiting_date', $date->toDateString())
            ->get();

        $existingByClassroomPeriod = [];
        foreach ($existingWaitings as $w) {
            $busyByPeriod[$w->period_number][$w->substitute_teacher_id] = true;
            $existingByClassroomPeriod["{$w->classroom_id}:{$w->period_number}"] = $w;
        }

        // Monthly waiting count per teacher (for fair rotation)
        $monthStart = $date->copy()->startOfMonth()->toDateString();
        $monthEnd = $date->copy()->endOfMonth()->toDateString();
        $monthlyWaitCounts = WaitingAssignment::query()
            ->selectRaw('substitute_teacher_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->whereBetween('waiting_date', [$monthStart, $monthEnd])
            ->groupBy('substitute_teacher_id')
            ->pluck('cnt', 'substitute_teacher_id')
            ->all();

        // Weekly timetable load per teacher
        $weeklyLoads = TimetableEntry::query()
            ->selectRaw('teacher_user_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->whereNotNull('teacher_user_id')
            ->groupBy('teacher_user_id')
            ->pluck('cnt', 'teacher_user_id')
            ->all();

        $slots = $absentEntries->map(function (TimetableEntry $entry) use (
            $allTeachers,
            $busyByPeriod,
            $monthlyWaitCounts,
            $dailyLoad,
            $weeklyLoads,
            $existingByClassroomPeriod
        ) {
            $existing = $existingByClassroomPeriod["{$entry->classroom_id}:{$entry->period_number}"] ?? null;

            $available = $allTeachers
                ->filter(fn (User $t) => empty($busyByPeriod[$entry->period_number][$t->id]))
                ->map(fn (User $t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'subject' => $t->teacher?->subject ?? '',
                    'monthly_waitings' => (int) ($monthlyWaitCounts[$t->id] ?? 0),
                    'daily_load' => (int) ($dailyLoad[$t->id] ?? 0),
                    'weekly_load' => (int) ($weeklyLoads[$t->id] ?? 0),
                ])
                ->sort(function ($a, $b) {
                    return [$a['monthly_waitings'], $a['daily_load'], $a['weekly_load']]
                        <=> [$b['monthly_waitings'], $b['daily_load'], $b['weekly_load']];
                })
                ->values()
                ->all();

            return [
                'entry_id' => $entry->id,
                'classroom_id' => $entry->classroom_id,
                'classroom_name' => $entry->classroom?->name ?? '',
                'period_number' => $entry->period_number,
                'subject' => $entry->subject,
                'assigned_waiting_id' => $existing?->id,
                'assigned_substitute_id' => $existing?->substitute_teacher_id,
                'available_teachers' => $available,
            ];
        })->values();

        return [
            'day_of_week' => $dayOfWeek,
            'is_weekend' => false,
            'slots' => $slots,
        ];
    }
}
