<?php

namespace App\Http\Controllers\Principal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreWaitingAssignmentRequest;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WaitingAssignmentController extends Controller
{
    /**
     * Suggest available (free) substitute teachers for an absent teacher's classes on a given date.
     */
    public function suggestions(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'absent_teacher_id' => ['required', 'integer'],
            'waiting_date' => ['required', 'date'],
            'prefer_same_subject' => ['nullable', 'boolean'],
            'enforce_weekly_cap' => ['nullable', 'boolean'],
            'max_weekly_waitings' => ['nullable', 'integer', 'min:1', 'max:25'],
            'sort_by' => ['nullable', 'in:fair_rotation,weekly_waitings,daily_load,weekly_load'],
        ]);

        $preferSameSubject = $request->has('prefer_same_subject')
            ? $request->boolean('prefer_same_subject')
            : true;
        $enforceWeeklyCap = $request->has('enforce_weekly_cap')
            ? $request->boolean('enforce_weekly_cap')
            : true;
        $maxWeeklyWaitings = (int) ($validated['max_weekly_waitings'] ?? 5);
        $sortBy = (string) ($validated['sort_by'] ?? 'fair_rotation');

        $date = Carbon::parse($validated['waiting_date']);
        // Carbon dayOfWeek: 0=Sunday .. 4=Thursday, 5=Friday, 6=Saturday
        $dayOfWeek = $date->dayOfWeek;

        if ($dayOfWeek > 4) {
            return response()->json([
                'day_of_week' => $dayOfWeek,
                'is_weekend' => true,
                'slots' => [],
                'message' => 'التاريخ المحدد يصادف عطلة نهاية الأسبوع (الجمعة أو السبت).',
            ]);
        }

        $absentTeacherId = (int) $validated['absent_teacher_id'];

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

        // Weekly waiting count per teacher (Sunday .. Saturday of the selected week)
        $weekStart = $date->copy()->startOfWeek(Carbon::SUNDAY)->toDateString();
        $weekEnd = $date->copy()->endOfWeek(Carbon::SATURDAY)->toDateString();
        $weeklyWaitCounts = WaitingAssignment::query()
            ->selectRaw('substitute_teacher_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->whereBetween('waiting_date', [$weekStart, $weekEnd])
            ->groupBy('substitute_teacher_id')
            ->pluck('cnt', 'substitute_teacher_id')
            ->all();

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
            $weeklyWaitCounts,
            $monthlyWaitCounts,
            $dailyLoad,
            $weeklyLoads,
            $existingByClassroomPeriod,
            $preferSameSubject,
            $enforceWeeklyCap,
            $maxWeeklyWaitings,
            $sortBy
        ) {
            $existing = $existingByClassroomPeriod["{$entry->classroom_id}:{$entry->period_number}"] ?? null;
            $slotSubject = mb_strtolower(trim((string) $entry->subject));
            $excludedByCapCount = 0;

            $freeTeachers = $allTeachers
                ->filter(fn (User $t) => empty($busyByPeriod[$entry->period_number][$t->id]))
                ->map(function (User $t) use ($slotSubject, $weeklyWaitCounts, $monthlyWaitCounts, $dailyLoad, $weeklyLoads, $maxWeeklyWaitings) {
                    $tSubject = mb_strtolower(trim((string) ($t->teacher?->subject ?? '')));
                    $sameSubject = $slotSubject !== '' && $tSubject !== ''
                        && (str_contains($tSubject, $slotSubject) || str_contains($slotSubject, $tSubject));
                    $weeklyWaitings = (int) ($weeklyWaitCounts[$t->id] ?? 0);

                    return [
                        'id' => $t->id,
                        'name' => $t->name,
                        'subject' => $t->teacher?->subject ?? '',
                        'same_subject' => $sameSubject,
                        'weekly_waitings' => $weeklyWaitings,
                        'reached_weekly_cap' => $weeklyWaitings >= $maxWeeklyWaitings,
                        'monthly_waitings' => (int) ($monthlyWaitCounts[$t->id] ?? 0),
                        'daily_load' => (int) ($dailyLoad[$t->id] ?? 0),
                        'weekly_load' => (int) ($weeklyLoads[$t->id] ?? 0),
                    ];
                });

            if ($enforceWeeklyCap) {
                $excludedByCapCount = $freeTeachers->where('reached_weekly_cap', true)->count();
                $freeTeachers = $freeTeachers->where('reached_weekly_cap', false);
            }

            $available = $freeTeachers
                ->sort(function ($a, $b) use ($preferSameSubject, $sortBy) {
                    $subjectA = $preferSameSubject ? ($a['same_subject'] ? 0 : 1) : 0;
                    $subjectB = $preferSameSubject ? ($b['same_subject'] ? 0 : 1) : 0;

                    $keyA = match ($sortBy) {
                        'weekly_waitings' => [$subjectA, $a['weekly_waitings'], $a['monthly_waitings'], $a['daily_load'], $a['weekly_load']],
                        'daily_load' => [$subjectA, $a['daily_load'], $a['weekly_waitings'], $a['monthly_waitings'], $a['weekly_load']],
                        'weekly_load' => [$subjectA, $a['weekly_load'], $a['weekly_waitings'], $a['daily_load'], $a['monthly_waitings']],
                        default => [$subjectA, $a['monthly_waitings'], $a['weekly_waitings'], $a['daily_load'], $a['weekly_load']],
                    };

                    $keyB = match ($sortBy) {
                        'weekly_waitings' => [$subjectB, $b['weekly_waitings'], $b['monthly_waitings'], $b['daily_load'], $b['weekly_load']],
                        'daily_load' => [$subjectB, $b['daily_load'], $b['weekly_waitings'], $b['monthly_waitings'], $b['weekly_load']],
                        'weekly_load' => [$subjectB, $b['weekly_load'], $b['weekly_waitings'], $b['daily_load'], $b['monthly_waitings']],
                        default => [$subjectB, $b['monthly_waitings'], $b['weekly_waitings'], $b['daily_load'], $b['weekly_load']],
                    };

                    return $keyA <=> $keyB;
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
                'excluded_by_cap_count' => $excludedByCapCount,
                'available_teachers' => $available,
            ];
        })->values();

        return response()->json([
            'day_of_week' => $dayOfWeek,
            'is_weekend' => false,
            'criteria' => [
                'prefer_same_subject' => $preferSameSubject,
                'enforce_weekly_cap' => $enforceWeeklyCap,
                'max_weekly_waitings' => $maxWeeklyWaitings,
                'sort_by' => $sortBy,
            ],
            'slots' => $slots,
        ]);
    }

    public function store(StoreWaitingAssignmentRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        // Prevent assigning a teacher who already has a regular class at that slot
        $hasRegularClass = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('teacher_user_id', $v['substitute_teacher_id'])
            ->where('day_of_week', $v['day_of_week'])
            ->where('period_number', $v['period_number'])
            ->exists();

        if ($hasRegularClass) {
            return response()->json([
                'message' => 'المعلم البديل لديه حصة أساسية في نفس الوقت ولا يمكن إسناد الانتظار له.',
            ], 422);
        }

        // Enforce weekly waiting cap (default: 5 per week) unless explicitly disabled by user
        $enforceWeeklyCap = $request->has('enforce_weekly_cap')
            ? $request->boolean('enforce_weekly_cap')
            : true;
        $maxWeeklyWaitings = max(1, (int) $request->input('max_weekly_waitings', 5));

        if ($enforceWeeklyCap) {
            $date = Carbon::parse($v['waiting_date']);
            $weekStart = $date->copy()->startOfWeek(Carbon::SUNDAY)->toDateString();
            $weekEnd = $date->copy()->endOfWeek(Carbon::SATURDAY)->toDateString();

            $weeklyCount = WaitingAssignment::query()
                ->where('school_id', $schoolId)
                ->where('substitute_teacher_id', $v['substitute_teacher_id'])
                ->whereBetween('waiting_date', [$weekStart, $weekEnd])
                ->where(function ($q) use ($v) {
                    $q->whereDate('waiting_date', '!=', $v['waiting_date'])
                        ->orWhere('classroom_id', '!=', $v['classroom_id'])
                        ->orWhere('period_number', '!=', $v['period_number']);
                })
                ->count();

            if ($weeklyCount >= $maxWeeklyWaitings) {
                return response()->json([
                    'message' => "بلغ المعلم البديل الحد الأقصى الأسبوعي لحصص الانتظار ({$maxWeeklyWaitings} حصص في الأسبوع). يمكنك تعديل خيارات التوزيع لتجاوز الحد.",
                ], 422);
            }
        }

        WaitingAssignment::updateOrCreate(
            [
                'school_id' => $schoolId,
                'waiting_date' => $v['waiting_date'],
                'classroom_id' => $v['classroom_id'],
                'period_number' => $v['period_number'],
            ],
            [
                'day_of_week' => $v['day_of_week'],
                'absent_teacher_id' => $v['absent_teacher_id'],
                'substitute_teacher_id' => $v['substitute_teacher_id'],
                'subject' => $v['subject'] ?? null,
                'notes' => $v['notes'] ?? null,
                'created_by' => $request->user()->id,
            ]
        );

        return response()->json([
            'message' => 'تم إسناد حصة الانتظار بنجاح.',
            'data' => TimetableController::buildPayload($schoolId, $v['waiting_date']),
        ], 201);
    }

    public function destroy(Request $request, WaitingAssignment $waiting): JsonResponse
    {
        if ($waiting->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا التكليف.');
        }

        $dateStr = $waiting->waiting_date->toDateString();
        $waiting->delete();

        return response()->json([
            'message' => 'تم إلغاء حصة الانتظار.',
            'data' => TimetableController::buildPayload($request->user()->school_id, $dateStr),
        ]);
    }
}
