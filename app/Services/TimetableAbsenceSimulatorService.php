<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\TimetableEntry;
use App\Models\User;

class TimetableAbsenceSimulatorService
{
    /**
     * Simulate an absent teacher on a given day of week (0=Sun..4=Thu) and suggest fair waiting substitutes.
     *
     * @return array<string, mixed>
     */
    public function simulate(int $schoolId, int $absentTeacherId, int $dayOfWeek): array
    {
        $absentTeacher = User::where('school_id', $schoolId)->findOrFail($absentTeacherId);

        $affectedEntries = TimetableEntry::query()
            ->with('classroom:id,name')
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $absentTeacherId)
            ->where('day_of_week', $dayOfWeek)
            ->orderBy('period_number')
            ->get();

        $allTeachers = User::query()
            ->with('teacher:id,user_id,subject')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->where('id', '!=', $absentTeacherId)
            ->get(['id', 'name']);

        $dayEntries = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('day_of_week', $dayOfWeek)
            ->whereNotNull('teacher_user_id')
            ->get(['teacher_user_id', 'period_number']);

        $busyMap = [];
        $dailyLoad = [];
        foreach ($dayEntries as $entry) {
            $tid = (int) $entry->teacher_user_id;
            $busyMap["{$tid}-{$entry->period_number}"] = true;
            $dailyLoad[$tid] = ($dailyLoad[$tid] ?? 0) + 1;
        }

        $slots = $affectedEntries->map(function (TimetableEntry $entry) use ($allTeachers, $busyMap, $dailyLoad) {
            $candidates = $allTeachers
                ->filter(fn (User $t) => empty($busyMap["{$t->id}-{$entry->period_number}"]))
                ->map(fn (User $t) => [
                    'teacher_id' => $t->id,
                    'name' => $t->name,
                    'subject' => $t->teacher?->subject ?? '',
                    'same_subject' => mb_strtolower((string) ($t->teacher?->subject ?? '')) === mb_strtolower((string) $entry->subject),
                    'day_load' => (int) ($dailyLoad[$t->id] ?? 0),
                ])
                ->sort(function (array $a, array $b) {
                    if ($a['same_subject'] !== $b['same_subject']) {
                        return $b['same_subject'] <=> $a['same_subject'];
                    }

                    return $a['day_load'] <=> $b['day_load'];
                })
                ->take(3)
                ->values()
                ->all();

            return [
                'period_number' => $entry->period_number,
                'classroom_name' => $entry->classroom?->name ?? 'فصل',
                'subject' => $entry->subject,
                'recommended_substitutes' => $candidates,
            ];
        })->values()->all();

        return [
            'absent_teacher' => [
                'id' => $absentTeacher->id,
                'name' => $absentTeacher->name,
            ],
            'day_of_week' => $dayOfWeek,
            'affected_periods_count' => count($slots),
            'slots' => $slots,
        ];
    }
}
