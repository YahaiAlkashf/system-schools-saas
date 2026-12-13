<?php

namespace App\Services;

use App\Enums\CurriculumStagePlan;
use App\Enums\UserRole;
use App\Models\SchoolClassroom;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TimetableAutoGeneratorService
{
    /**
     * Automatically generate a conflict-free weekly timetable for a school.
     *
     * @return array{placed: int, skipped: int, classrooms_count: int, conflicts: int}
     */
    public function generate(int $schoolId, CurriculumStagePlan $plan, bool $replaceExisting = false): array
    {
        $classrooms = SchoolClassroom::where('school_id', $schoolId)
            ->orderBy('grade')
            ->orderBy('name')
            ->get();

        if ($classrooms->isEmpty()) {
            return [
                'placed' => 0,
                'skipped' => 0,
                'classrooms_count' => 0,
                'conflicts' => 0,
            ];
        }

        $teachers = User::query()
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->with('teacher:id,user_id,subject,weekly_quota')
            ->orderBy('name')
            ->get();

        $placed = 0;
        $skipped = 0;

        DB::transaction(function () use (
            $schoolId,
            $plan,
            $replaceExisting,
            $classrooms,
            $teachers,
            &$placed,
            &$skipped
        ) {
            if ($replaceExisting) {
                TimetableEntry::where('school_id', $schoolId)->delete();
            }

            // Track busy teachers: [day][period][teacher_user_id] = true
            $teacherBusy = [];
            // Track teacher weekly load: [teacher_user_id] = count
            $teacherLoad = [];
            // Track occupied classroom slots: [classroom_id][day][period] = true
            $classBusy = [];
            // Track subjects already placed in a classroom on a given day: [classroom_id][day][subject] = count
            $classDaySubjects = [];

            if (! $replaceExisting) {
                $existing = TimetableEntry::where('school_id', $schoolId)->get();
                foreach ($existing as $entry) {
                    $classBusy[$entry->classroom_id][$entry->day_of_week][$entry->period_number] = true;
                    $classDaySubjects[$entry->classroom_id][$entry->day_of_week][$entry->subject] =
                        ($classDaySubjects[$entry->classroom_id][$entry->day_of_week][$entry->subject] ?? 0) + 1;
                    if ($entry->teacher_user_id) {
                        $teacherBusy[$entry->day_of_week][$entry->period_number][$entry->teacher_user_id] = true;
                        $teacherLoad[$entry->teacher_user_id] = ($teacherLoad[$entry->teacher_user_id] ?? 0) + 1;
                    }
                }
            }

            $days = [0, 1, 2, 3, 4]; // Sunday .. Thursday
            $planSubjects = $plan->subjects();

            foreach ($classrooms as $classroom) {
                $periodsPerDay = max(1, min(8, (int) ($classroom->periods_per_day ?: $plan->periodsPerDay())));

                // Build flat queue of subject occurrences for this classroom
                $subjectQueue = [];
                foreach ($planSubjects as $item) {
                    for ($i = 0; $i < $item['periods']; $i++) {
                        $subjectQueue[] = $item['subject'];
                    }
                }

                // Cap queue to available slots in the week
                $weeklyCap = count($days) * $periodsPerDay;
                $subjectQueue = array_slice($subjectQueue, 0, $weeklyCap);

                foreach ($subjectQueue as $subject) {
                    $slotFound = false;

                    // Pick candidate teachers matching this subject (or fallback to any teacher with lowest load)
                    $matchingTeachers = $teachers->filter(function (User $t) use ($subject) {
                        $tSub = mb_strtolower(trim((string) ($t->teacher?->subject ?? '')));
                        $target = mb_strtolower(trim($subject));

                        return $tSub !== '' && (str_contains($tSub, $target) || str_contains($target, $tSub));
                    });

                    $candidatePool = $matchingTeachers->isNotEmpty() ? $matchingTeachers : $teachers;

                    // Try two passes: pass 0 avoids repeating the same subject on the same day, pass 1 allows it
                    for ($pass = 0; $pass <= 1 && ! $slotFound; $pass++) {
                        foreach ($days as $day) {
                            if ($pass === 0 && ($classDaySubjects[$classroom->id][$day][$subject] ?? 0) > 0) {
                                continue;
                            }

                            for ($period = 1; $period <= $periodsPerDay; $period++) {
                                if (! empty($classBusy[$classroom->id][$day][$period])) {
                                    continue;
                                }

                                // Find least-loaded available teacher for this (day, period)
                                $chosenTeacher = $candidatePool
                                    ->filter(function (User $t) use ($teacherBusy, $teacherLoad, $day, $period) {
                                        if (! empty($teacherBusy[$day][$period][$t->id])) {
                                            return false;
                                        }
                                        $quota = (int) ($t->teacher?->weekly_quota ?: 24);

                                        return ($teacherLoad[$t->id] ?? 0) < $quota;
                                    })
                                    ->sortBy(fn (User $t) => $teacherLoad[$t->id] ?? 0)
                                    ->first();

                                TimetableEntry::create([
                                    'school_id' => $schoolId,
                                    'classroom_id' => $classroom->id,
                                    'teacher_user_id' => $chosenTeacher?->id,
                                    'day_of_week' => $day,
                                    'period_number' => $period,
                                    'subject' => $subject,
                                    'room' => $classroom->name,
                                ]);

                                $classBusy[$classroom->id][$day][$period] = true;
                                $classDaySubjects[$classroom->id][$day][$subject] =
                                    ($classDaySubjects[$classroom->id][$day][$subject] ?? 0) + 1;

                                if ($chosenTeacher) {
                                    $teacherBusy[$day][$period][$chosenTeacher->id] = true;
                                    $teacherLoad[$chosenTeacher->id] = ($teacherLoad[$chosenTeacher->id] ?? 0) + 1;
                                }

                                $placed++;
                                $slotFound = true;
                                break 2;
                            }
                        }
                    }

                    if (! $slotFound) {
                        $skipped++;
                    }
                }
            }
        });

        return [
            'placed' => $placed,
            'skipped' => $skipped,
            'classrooms_count' => $classrooms->count(),
            'conflicts' => 0,
        ];
    }
}
