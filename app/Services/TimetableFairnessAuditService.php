<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\TimetableEntry;
use App\Models\User;

class TimetableFairnessAuditService
{
    public const MAX_WEEKLY_QUOTA = 24;

    /**
     * Audit a school's timetable against the 7 mandatory fairness & regulatory criteria.
     *
     * @return array<string, mixed>
     */
    public function audit(int $schoolId): array
    {
        $entries = TimetableEntry::query()
            ->with(['teacher:id,name', 'classroom:id,name'])
            ->where('school_id', $schoolId)
            ->get();

        $teachers = User::query()
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->get(['id', 'name']);

        // 1. Check 24-period weekly cap
        $perTeacher = $entries->whereNotNull('teacher_user_id')->groupBy('teacher_user_id');
        $overQuotaTeachers = [];
        foreach ($perTeacher as $teacherId => $teacherEntries) {
            if ($teacherEntries->count() > self::MAX_WEEKLY_QUOTA) {
                $name = $teacherEntries->first()?->teacher?->name ?? "معلم #{$teacherId}";
                $overQuotaTeachers[] = "{$name} ({$teacherEntries->count()} حصة)";
            }
        }

        // 2. Check teacher slot conflicts (same day + period in multiple classrooms)
        $conflicts = [];
        $groupedBySlot = $entries->whereNotNull('teacher_user_id')
            ->groupBy(fn (TimetableEntry $e) => "{$e->teacher_user_id}-{$e->day_of_week}-{$e->period_number}");
        foreach ($groupedBySlot as $slotEntries) {
            if ($slotEntries->count() > 1) {
                $first = $slotEntries->first();
                $conflicts[] = ($first->teacher?->name ?? 'معلم') . " — يوم {$first->day_of_week} حصة {$first->period_number}";
            }
        }

        // 3. Check unassigned periods (missing teacher)
        $unassignedCount = $entries->whereNull('teacher_user_id')->count();

        // 4. First-period fairness (no teacher gets > 4 first periods)
        $heavyFirstPeriod = [];
        foreach ($perTeacher as $teacherId => $teacherEntries) {
            $firstCount = $teacherEntries->where('period_number', 1)->count();
            if ($firstCount > 4) {
                $heavyFirstPeriod[] = ($teacherEntries->first()?->teacher?->name ?? "#{$teacherId}") . " ({$firstCount} حصص أولى)";
            }
        }

        // 5. Last-period fairness (no teacher gets > 4 last periods >= 6)
        $heavyLastPeriod = [];
        foreach ($perTeacher as $teacherId => $teacherEntries) {
            $lastCount = $teacherEntries->where('period_number', '>=', 6)->count();
            if ($lastCount > 4) {
                $heavyLastPeriod[] = ($teacherEntries->first()?->teacher?->name ?? "#{$teacherId}") . " ({$lastCount} حصص أخيرة)";
            }
        }

        // 6. Daily load cap (no teacher > 6 periods in a single day)
        $heavyDailyLoad = [];
        foreach ($perTeacher as $teacherId => $teacherEntries) {
            $byDay = $teacherEntries->groupBy('day_of_week');
            foreach ($byDay as $day => $dayEntries) {
                if ($dayEntries->count() > 6) {
                    $heavyDailyLoad[] = ($teacherEntries->first()?->teacher?->name ?? "#{$teacherId}") . " (يوم {$day}: {$dayEntries->count()} حصص)";
                }
            }
        }

        // 7. Minimum schedule completeness (at least 1 entry exists)
        $hasEntries = $entries->count() > 0;

        $criteria = [
            [
                'code' => 'FC-01',
                'title' => 'الالتزام بحد النصاب الوزاري (24 حصة أسبوعياً)',
                'passed' => count($overQuotaTeachers) === 0,
                'details' => count($overQuotaTeachers) === 0 ? 'جميع المعلمين ضمن الحد النظامي (≤ 24 حصة).' : implode('، ', $overQuotaTeachers),
            ],
            [
                'code' => 'FC-02',
                'title' => 'خلو الجدول من تعارضات المعلمين (نفس اليوم والحصة)',
                'passed' => count($conflicts) === 0,
                'details' => count($conflicts) === 0 ? 'لا توجد أي تعارضات زمنية.' : implode('، ', array_slice($conflicts, 0, 5)),
            ],
            [
                'code' => 'FC-03',
                'title' => 'اكتمال إسناد المعلمين لجميع الحصص',
                'passed' => $unassignedCount === 0,
                'details' => $unassignedCount === 0 ? 'جميع الحصص المسجلة مسندة لمعلمين.' : "يوجد {$unassignedCount} حصة بدون معلم مسند.",
            ],
            [
                'code' => 'FC-04',
                'title' => 'عدالة توزيع الحصص الأولى',
                'passed' => count($heavyFirstPeriod) === 0,
                'details' => count($heavyFirstPeriod) === 0 ? 'توزيع الحصص الأولى متوازن.' : implode('، ', $heavyFirstPeriod),
            ],
            [
                'code' => 'FC-05',
                'title' => 'عدالة توزيع الحصص الأخيرة',
                'passed' => count($heavyLastPeriod) === 0,
                'details' => count($heavyLastPeriod) === 0 ? 'توزيع الحصص الأخيرة متوازن.' : implode('، ', $heavyLastPeriod),
            ],
            [
                'code' => 'FC-06',
                'title' => 'توازن العبء اليومي للمعلم (≤ 6 حصص/يوم)',
                'passed' => count($heavyDailyLoad) === 0,
                'details' => count($heavyDailyLoad) === 0 ? 'لا يوجد إرهاق يومي يتجاوز 6 حصص.' : implode('، ', array_slice($heavyDailyLoad, 0, 5)),
            ],
            [
                'code' => 'FC-07',
                'title' => 'جاهزية بيانات الجدول للتعميم والاعتماد',
                'passed' => $hasEntries,
                'details' => $hasEntries ? "إجمالي الحصص المسجلة: {$entries->count()} حصة عبر {$teachers->count()} معلم." : 'الجدول فارغ حالياً ولم تُضف حصص بعد.',
            ],
        ];

        $passedCount = collect($criteria)->where('passed', true)->count();
        $score = (int) round(($passedCount / count($criteria)) * 100);

        return [
            'passed' => $passedCount === count($criteria),
            'passed_count' => $passedCount,
            'total_criteria' => count($criteria),
            'score_pct' => $score,
            'entries_count' => $entries->count(),
            'criteria' => $criteria,
        ];
    }
}
