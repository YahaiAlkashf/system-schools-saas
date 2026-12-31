<?php

namespace App\Http\Controllers\Principal;

use App\Enums\CurriculumStagePlan;
use App\Enums\DutySlotType;
use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use App\Enums\TimetableApprovalStep;
use App\Enums\TimetableSeason;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\AdvanceTimetableApprovalRequest;
use App\Http\Requests\Principal\AssignSubstituteAndMarkAbsentRequest;
use App\Http\Requests\Principal\AutoGenerateTimetableRequest;
use App\Http\Requests\Principal\SaveBellScheduleRequest;
use App\Http\Requests\Principal\SavePeriodAlertSettingsRequest;
use App\Http\Requests\Principal\SaveTimetableEntryRequest;
use App\Http\Requests\Principal\SimulateTeacherAbsenceRequest;
use App\Models\DailyDutySchedule;
use App\Models\SchoolBellSchedule;
use App\Models\SchoolClassroom;
use App\Models\TeacherAbsenceInquiry;
use App\Models\TimetableApprovalWorkflow;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\WaitingAssignment;
use App\Services\AiTimetableGeneratorService;
use App\Services\GowaWhatsAppService;
use App\Services\TimetableAbsenceSimulatorService;
use App\Services\TimetableAutoGeneratorService;
use App\Services\TimetableFairnessAuditService;
use Illuminate\Support\Str;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $data = self::buildPayload($school->id, $request->input('waiting_date'));

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('Principal/Timetable', [
            'initialData' => $data,
            'schoolName' => $school->name,
        ]);
    }

    public function saveEntry(SaveTimetableEntryRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        // Check for teacher conflict in another classroom at the same day & period
        if (! empty($v['teacher_user_id'])) {
            $conflict = TimetableEntry::query()
                ->with(['classroom:id,name', 'teacher:id,name'])
                ->where('school_id', $schoolId)
                ->where('teacher_user_id', $v['teacher_user_id'])
                ->where('day_of_week', $v['day_of_week'])
                ->where('period_number', $v['period_number'])
                ->where('classroom_id', '!=', $v['classroom_id'])
                ->first();

            if ($conflict) {
                return response()->json([
                    'message' => "تعارض في الجدول: المعلم ({$conflict->teacher?->name}) لديه حصة في فصل ({$conflict->classroom?->name}) في نفس اليوم ونفس الحصة.",
                ], 422);
            }
        }

        TimetableEntry::updateOrCreate(
            [
                'school_id' => $schoolId,
                'classroom_id' => $v['classroom_id'],
                'day_of_week' => $v['day_of_week'],
                'period_number' => $v['period_number'],
            ],
            [
                'teacher_user_id' => $v['teacher_user_id'] ?? null,
                'subject' => trim($v['subject']),
                'room' => isset($v['room']) ? trim((string) $v['room']) : null,
            ]
        );

        return response()->json([
            'message' => 'تم حفظ الحصة في الجدول بنجاح.',
            'data' => self::buildPayload($schoolId),
        ]);
    }

    public function deleteEntry(Request $request, TimetableEntry $entry): JsonResponse
    {
        if ($entry->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتعديل هذا الجدول.');
        }

        $entry->delete();

        return response()->json([
            'message' => 'تم تفريغ الحصة بنجاح.',
            'data' => self::buildPayload($request->user()->school_id),
        ]);
    }

    public function saveBellSchedule(SaveBellScheduleRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        $periods = SchoolBellSchedule::computePeriods(
            $v['first_period_time'],
            (int) $v['period_minutes'],
            (int) $v['break_after_period'],
            (int) $v['break_minutes'],
            (int) $v['periods_per_day']
        );

        SchoolBellSchedule::updateOrCreate(
            ['school_id' => $schoolId],
            [
                'season' => $v['season'],
                'assembly_time' => $v['assembly_time'],
                'first_period_time' => $v['first_period_time'],
                'period_minutes' => (int) $v['period_minutes'],
                'break_after_period' => (int) $v['break_after_period'],
                'break_minutes' => (int) $v['break_minutes'],
                'periods_per_day' => (int) $v['periods_per_day'],
                'periods_json' => $periods,
            ]
        );

        return response()->json([
            'message' => 'تم حفظ أوقات الدوام الرسمي بنجاح.',
            'data' => self::buildPayload($schoolId),
        ]);
    }

    public function autoGenerate(
        AutoGenerateTimetableRequest $request,
        TimetableAutoGeneratorService $generator
    ): JsonResponse {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();
        $plan = CurriculumStagePlan::from($v['stage_plan']);
        $replaceExisting = (bool) ($v['replace_existing'] ?? false);

        $summary = $generator->generate($schoolId, $plan, $replaceExisting);

        if ($summary['classrooms_count'] === 0) {
            return response()->json([
                'message' => 'يرجى إضافة فصول دراسية (أو استيرادها من سجل الطلاب) قبل التوليد التلقائي للجدول.',
            ], 422);
        }

        return response()->json([
            'message' => "تم توليد الجدول التلقائي بنجاح ({$summary['placed']} حصة موزعة على {$summary['classrooms_count']} فصل بدون تعارضات).",
            'summary' => $summary,
            'data' => self::buildPayload($schoolId),
        ]);
    }

    public function aiSuggest(
        Request $request,
        AiTimetableGeneratorService $aiTimetable
    ): JsonResponse {
        $v = $request->validate([
            'stage_plan' => ['required', Rule::enum(CurriculumStagePlan::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            'replace_existing' => ['nullable', 'boolean'],
        ], [
            'stage_plan.required' => 'يرجى اختيار خطة المرحلة الدراسية.',
        ]);

        $user = $request->user();
        $result = $aiTimetable->suggest(
            $user->school,
            $user->id,
            CurriculumStagePlan::from($v['stage_plan']),
            (string) ($v['notes'] ?? ''),
            (bool) ($v['replace_existing'] ?? false)
        );

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['message'] ?? 'تعذّر اقتراح الجدول بالذكاء الاصطناعي.',
                'error_code' => $result['error_code'] ?? null,
                'quota' => $result['quota'] ?? null,
            ], $result['status'] ?? 422);
        }

        return response()->json([
            'message' => 'تم إعداد اقتراح الجدول المدرسي بالذكاء الاصطناعي بنجاح.',
            'proposal' => [
                'summary' => $result['summary'],
                'applied_notes' => $result['applied_notes'],
                'entries' => $result['entries'],
                'stats' => $result['stats'],
                'key_source' => $result['key_source'],
                'provider_mode' => $result['provider_mode'],
                'model_used' => $result['model_used'],
            ],
            'quota' => $result['quota'],
        ]);
    }

    public function aiApply(
        Request $request,
        AiTimetableGeneratorService $aiTimetable
    ): JsonResponse {
        $v = $request->validate([
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.classroom_id' => ['required', 'integer'],
            'entries.*.day_of_week' => ['required', 'integer', 'min:0', 'max:4'],
            'entries.*.period_number' => ['required', 'integer', 'min:1', 'max:8'],
            'entries.*.subject' => ['required', 'string', 'max:120'],
            'entries.*.teacher_user_id' => ['nullable', 'integer'],
            'replace_existing' => ['nullable', 'boolean'],
        ]);

        $schoolId = $request->user()->school_id;
        $applied = $aiTimetable->applyProposal(
            $schoolId,
            $v['entries'],
            (bool) ($v['replace_existing'] ?? false)
        );

        return response()->json([
            'message' => "تم اعتماد وتطبيق الجدول المقترح بالذكاء الاصطناعي بنجاح ({$applied['saved']} حصة بدون تعارضات).",
            'applied' => $applied,
            'data' => self::buildPayload($schoolId),
        ]);
    }

    /**
     * Build complete payload for classrooms, teachers with quota stats, entries, and waiting records.
     *
     * @return array<string, mixed>
     */
    public static function buildPayload(int $schoolId, ?string $waitingDate = null): array
    {
        $targetDate = $waitingDate ?: now()->toDateString();

        $classrooms = SchoolClassroom::query()
            ->where('school_id', $schoolId)
            ->orderBy('name')
            ->get()
            ->map(fn (SchoolClassroom $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'grade' => $c->grade ?? '',
                'periods_per_day' => $c->periods_per_day,
            ])
            ->values();

        $entries = TimetableEntry::query()
            ->with(['classroom:id,name', 'teacher:id,name'])
            ->where('school_id', $schoolId)
            ->get()
            ->map(fn (TimetableEntry $e) => [
                'id' => $e->id,
                'classroom_id' => $e->classroom_id,
                'classroom_name' => $e->classroom?->name ?? '',
                'teacher_user_id' => $e->teacher_user_id,
                'teacher_name' => $e->teacher?->name ?? '',
                'day_of_week' => $e->day_of_week,
                'period_number' => $e->period_number,
                'subject' => $e->subject,
                'room' => $e->room ?? '',
            ])
            ->values();

        $assignedByTeacher = $entries->whereNotNull('teacher_user_id')->groupBy('teacher_user_id');

        $monthStart = Carbon::parse($targetDate)->startOfMonth()->toDateString();
        $monthEnd = Carbon::parse($targetDate)->endOfMonth()->toDateString();
        $monthlyWaitCounts = WaitingAssignment::query()
            ->selectRaw('substitute_teacher_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->whereBetween('waiting_date', [$monthStart, $monthEnd])
            ->groupBy('substitute_teacher_id')
            ->pluck('cnt', 'substitute_teacher_id')
            ->all();

        $teachers = User::query()
            ->with('teacher')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'subject' => $u->teacher?->subject ?? '',
                'weekly_quota' => (int) ($u->teacher?->weekly_quota ?: 24),
                'assigned_count' => isset($assignedByTeacher[$u->id]) ? $assignedByTeacher[$u->id]->count() : 0,
                'monthly_waitings' => (int) ($monthlyWaitCounts[$u->id] ?? 0),
            ])
            ->values();

        $waitings = WaitingAssignment::query()
            ->with(['classroom:id,name', 'absentTeacher:id,name', 'substituteTeacher:id,name'])
            ->where('school_id', $schoolId)
            ->whereDate('waiting_date', $targetDate)
            ->orderBy('period_number')
            ->get()
            ->map(fn (WaitingAssignment $w) => [
                'id' => $w->id,
                'waiting_date' => $w->waiting_date->toDateString(),
                'day_of_week' => $w->day_of_week,
                'period_number' => $w->period_number,
                'classroom_id' => $w->classroom_id,
                'classroom_name' => $w->classroom?->name ?? '',
                'absent_teacher_id' => $w->absent_teacher_id,
                'absent_teacher_name' => $w->absentTeacher?->name ?? '',
                'substitute_teacher_id' => $w->substitute_teacher_id,
                'substitute_teacher_name' => $w->substituteTeacher?->name ?? '',
                'subject' => $w->subject ?? '',
                'notes' => $w->notes ?? '',
            ])
            ->values();

        $dailyDuties = DailyDutySchedule::query()
            ->with('teacher:id,name')
            ->where('school_id', $schoolId)
            ->orderBy('day_of_week')
            ->orderBy('id')
            ->get()
            ->map(fn (DailyDutySchedule $d) => [
                'id' => $d->id,
                'day_of_week' => $d->day_of_week,
                'slot_type' => $d->slot_type->value,
                'slot_label' => $d->slot_type->label(),
                'teacher_user_id' => $d->teacher_user_id,
                'teacher_name' => $d->teacher?->name ?? '',
                'location' => $d->location ?? '',
                'notes' => $d->notes ?? '',
            ])
            ->values();

        return [
            'classrooms' => $classrooms,
            'teachers' => $teachers,
            'entries' => $entries,
            'waitings' => $waitings,
            'waiting_date' => $targetDate,
            'daily_duties' => $dailyDuties,
            'duty_slots' => collect(DutySlotType::cases())->map(fn (DutySlotType $s) => [
                'value' => $s->value,
                'label' => $s->label(),
                'default_location' => $s->defaultLocation(),
            ])->values(),
            'bell_schedule' => SchoolBellSchedule::forSchoolOrDefault($schoolId),
            'season_presets' => collect(TimetableSeason::cases())->mapWithKeys(fn (TimetableSeason $s) => [
                $s->value => [
                    'label' => $s->label(),
                    ...$s->preset(),
                ],
            ])->all(),
            'stage_plans' => collect(CurriculumStagePlan::cases())->map(fn (CurriculumStagePlan $p) => [
                'value' => $p->value,
                'label' => $p->label(),
                'periods_per_day' => $p->periodsPerDay(),
                'subjects_count' => count($p->subjects()),
            ])->values(),
            'approval_steps' => TimetableApprovalStep::options(),
            'approval_workflow' => TimetableApprovalWorkflow::firstOrCreate(
                ['school_id' => $schoolId, 'academic_year' => '1447-1448', 'term' => 'term_1'],
                ['current_step' => TimetableApprovalStep::DRAFT->value, 'step_history' => []]
            ),
        ];
    }

    public function fairnessAudit(Request $request, TimetableFairnessAuditService $auditService): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $report = $auditService->audit($schoolId);

        TimetableApprovalWorkflow::updateOrCreate(
            ['school_id' => $schoolId, 'academic_year' => '1447-1448', 'term' => 'term_1'],
            [
                'audit_passed' => $report['passed'],
                'audit_summary' => $report,
                'updated_by' => $request->user()->id,
            ]
        );

        return response()->json($report);
    }

    public function simulateAbsence(SimulateTeacherAbsenceRequest $request, TimetableAbsenceSimulatorService $simulator): JsonResponse
    {
        $v = $request->validated();
        $result = $simulator->simulate(
            $request->user()->school_id,
            (int) $v['teacher_user_id'],
            (int) $v['day_of_week']
        );

        return response()->json($result);
    }

    public function advanceApproval(AdvanceTimetableApprovalRequest $request, TimetableFairnessAuditService $auditService): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();
        $year = $v['academic_year'] ?? '1447-1448';
        $term = $v['term'] ?? 'term_1';

        $workflow = TimetableApprovalWorkflow::firstOrCreate(
            ['school_id' => $schoolId, 'academic_year' => $year, 'term' => $term],
            ['current_step' => TimetableApprovalStep::DRAFT->value, 'step_history' => []]
        );

        $current = $workflow->current_step instanceof TimetableApprovalStep
            ? $workflow->current_step
            : (TimetableApprovalStep::tryFrom((string) $workflow->current_step) ?? TimetableApprovalStep::DRAFT);

        $next = ! empty($v['target_step'])
            ? TimetableApprovalStep::from($v['target_step'])
            : ($current->next() ?? $current);

        $audit = $auditService->audit($schoolId);
        $history = is_array($workflow->step_history) ? $workflow->step_history : [];
        $history[] = [
            'from' => $current->value,
            'to' => $next->value,
            'to_label' => $next->label(),
            'notes' => $v['notes'] ?? '',
            'by' => $request->user()->name,
            'at' => now()->format('Y-m-d H:i'),
        ];

        $workflow->update([
            'current_step' => $next->value,
            'audit_passed' => $audit['passed'],
            'audit_summary' => $audit,
            'step_history' => $history,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => "تم الانتقال إلى المرحلة: {$next->label()}",
            'workflow' => $workflow->fresh(),
            'audit' => $audit,
        ]);
    }

    public function savePeriodAlertSettings(SavePeriodAlertSettingsRequest $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $v = $request->validated();

        $defaultPreset = TimetableSeason::SUMMER->preset();
        $schedule = SchoolBellSchedule::firstOrCreate(
            ['school_id' => $schoolId],
            [
                'season' => TimetableSeason::SUMMER,
                'assembly_time' => $defaultPreset['assembly_time'],
                'first_period_time' => $defaultPreset['first_period_time'],
                'period_minutes' => $defaultPreset['period_minutes'],
                'break_after_period' => $defaultPreset['break_after_period'],
                'break_minutes' => $defaultPreset['break_minutes'],
                'periods_per_day' => $defaultPreset['periods_per_day'],
                'periods_json' => SchoolBellSchedule::computePeriods(
                    $defaultPreset['first_period_time'],
                    $defaultPreset['period_minutes'],
                    $defaultPreset['break_after_period'],
                    $defaultPreset['break_minutes'],
                    $defaultPreset['periods_per_day']
                ),
            ]
        );

        $schedule->update([
            'whatsapp_period_alerts_enabled' => (bool) $v['whatsapp_period_alerts_enabled'],
            'whatsapp_alert_minutes_before' => (int) $v['whatsapp_alert_minutes_before'],
        ]);

        return response()->json([
            'message' => $v['whatsapp_period_alerts_enabled']
                ? "تم تفعيل تنبيهات واتساب قبل الحصة بـ {$v['whatsapp_alert_minutes_before']} دقائق."
                : 'تم إيقاف تنبيهات واتساب التلقائية قبل الحصص.',
            'bell_schedule' => SchoolBellSchedule::forSchoolOrDefault($schoolId),
        ]);
    }

    public function testPeriodAlert(Request $request, GowaWhatsAppService $whatsapp): JsonResponse
    {
        $user = $request->user();
        $phone = trim((string) ($request->input('phone') ?: $user->phone ?: ''));
        $minutes = max(1, (int) $request->input('minutes_before', 5));

        if ($phone === '') {
            return response()->json(['message' => 'يرجى إدخال رقم جوال لإرسال الرسالة التجريبية.'], 422);
        }

        $schoolName = $user->school?->name ?? 'المدرسة';
        $text = "تنبيه تجريبي للحصص — {$schoolName}\nتبدأ الحصة القادمة بعد {$minutes} دقائق. (منصة مِدراك)";

        try {
            $whatsapp->sendText($phone, $text, $user->school_id);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'تم تجهيز نص التنبيه بنجاح (تعذر الإرسال الفعلي لأن بوابة واتساب غير متصلة حالياً).',
                'preview' => $text,
            ]);
        }

        return response()->json([
            'message' => 'تم إرسال تنبيه واتساب التجريبي بنجاح.',
            'preview' => $text,
        ]);
    }

    /**
     * Generate sorted list of available (free) teachers for a given day & period,
     * highlighting the #1 best recommended teacher.
     */
    public function availableTeachers(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;
        $dayOfWeek = (int) $request->input('day_of_week', 0);
        $periodNumber = (int) $request->input('period_number', 1);
        $subject = trim((string) $request->input('subject', ''));
        $excludeTeacherId = (int) $request->input('exclude_teacher_id', 0);
        $waitingDate = (string) ($request->input('waiting_date') ?: now()->toDateString());

        $busyTeacherIds = TimetableEntry::query()
            ->where('school_id', $schoolId)
            ->where('day_of_week', $dayOfWeek)
            ->where('period_number', $periodNumber)
            ->whereNotNull('teacher_user_id')
            ->pluck('teacher_user_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        $busyWaitingIds = WaitingAssignment::query()
            ->where('school_id', $schoolId)
            ->whereDate('waiting_date', $waitingDate)
            ->where('period_number', $periodNumber)
            ->pluck('substitute_teacher_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        $blockedIds = array_unique(array_merge($busyTeacherIds, $busyWaitingIds, $excludeTeacherId ? [$excludeTeacherId] : []));

        $dailyLoads = TimetableEntry::query()
            ->selectRaw('teacher_user_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->where('day_of_week', $dayOfWeek)
            ->whereNotNull('teacher_user_id')
            ->groupBy('teacher_user_id')
            ->pluck('cnt', 'teacher_user_id');

        $waitingCounts = WaitingAssignment::query()
            ->selectRaw('substitute_teacher_id, COUNT(*) as cnt')
            ->where('school_id', $schoolId)
            ->groupBy('substitute_teacher_id')
            ->pluck('cnt', 'substitute_teacher_id');

        $available = User::query()
            ->with('teacher:id,user_id,subject')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->when(count($blockedIds) > 0, fn ($q) => $q->whereNotIn('id', $blockedIds))
            ->get(['id', 'name', 'phone'])
            ->map(function (User $t) use ($subject, $dailyLoads, $waitingCounts) {
                $tSubject = trim((string) ($t->teacher?->subject ?? ''));
                $sameSubject = $subject !== '' && $tSubject !== '' && mb_strtolower($tSubject) === mb_strtolower($subject);

                return [
                    'id' => $t->id,
                    'name' => $t->name,
                    'phone' => $t->phone ?? '',
                    'subject' => $tSubject ?: 'عام',
                    'same_subject' => $sameSubject,
                    'daily_load' => (int) ($dailyLoads[$t->id] ?? 0),
                    'waiting_count' => (int) ($waitingCounts[$t->id] ?? 0),
                ];
            })
            ->sort(function (array $a, array $b) {
                if ($a['same_subject'] !== $b['same_subject']) {
                    return $b['same_subject'] <=> $a['same_subject'];
                }
                if ($a['daily_load'] !== $b['daily_load']) {
                    return $a['daily_load'] <=> $b['daily_load'];
                }

                return $a['waiting_count'] <=> $b['waiting_count'];
            })
            ->values()
            ->map(function (array $item, int $idx) {
                $item['is_best_recommended'] = $idx === 0;

                return $item;
            })
            ->all();

        return response()->json([
            'available_teachers' => $available,
            'count' => count($available),
        ]);
    }

    /**
     * One-click assign substitute teacher into WaitingAssignment AND automatically mark the original teacher absent.
     */
    public function assignSubstituteAndMarkAbsent(AssignSubstituteAndMarkAbsentRequest $request): JsonResponse
    {
        $user = $request->user();
        $schoolId = $user->school_id;
        $v = $request->validated();

        $waiting = WaitingAssignment::updateOrCreate(
            [
                'school_id' => $schoolId,
                'waiting_date' => $v['waiting_date'],
                'period_number' => (int) $v['period_number'],
                'classroom_id' => (int) $v['classroom_id'],
            ],
            [
                'day_of_week' => (int) $v['day_of_week'],
                'absent_teacher_id' => (int) $v['absent_teacher_id'],
                'substitute_teacher_id' => (int) $v['substitute_teacher_id'],
                'subject' => $v['subject'] ?? null,
                'notes' => $v['notes'] ?? 'إسناد تلقائي من قائمة المعلمين المتاحين',
                'created_by' => $user->id,
            ]
        );

        $absenceMarked = false;
        if (($v['mark_absent'] ?? true) === true) {
            $alreadyRecorded = TeacherAbsenceInquiry::query()
                ->where('school_id', $schoolId)
                ->where('teacher_id', (int) $v['absent_teacher_id'])
                ->whereDate('incident_date', $v['waiting_date'])
                ->where('period_number', (int) $v['period_number'])
                ->exists();

            if (! $alreadyRecorded) {
                $absentTeacher = User::find((int) $v['absent_teacher_id']);
                $seq = TeacherAbsenceInquiry::where('school_id', $schoolId)->count() + 1;

                TeacherAbsenceInquiry::create([
                    'school_id' => $schoolId,
                    'teacher_id' => (int) $v['absent_teacher_id'],
                    'created_by' => $user->id,
                    'inquiry_number' => 'ABS-' . date('Y') . '-' . str_pad((string) $seq, 4, '0', STR_PAD_LEFT),
                    'token' => Str::random(40),
                    'inquiry_type' => TeacherInquiryType::CLASS_LATENESS,
                    'incident_date' => $v['waiting_date'],
                    'period_number' => (int) $v['period_number'],
                    'subject_name' => $v['subject'] ?? null,
                    'vp_initial_notes' => 'تم تسجيل الغياب تلقائياً عند إسناد معلم بديل (انتظار).',
                    'teacher_phone' => $absentTeacher?->phone,
                    'status' => TeacherInquiryStatus::PENDING_TEACHER,
                ]);
                $absenceMarked = true;
            }
        }

        return response()->json([
            'message' => $absenceMarked
                ? 'تم إسناد المعلم البديل في حصص الانتظار وتسجيل غياب المعلم الأساسي تلقائياً.'
                : 'تم إسناد المعلم البديل في حصص الانتظار بنجاح.',
            'waiting_id' => $waiting->id,
            'absence_marked' => $absenceMarked,
            'data' => self::buildPayload($schoolId, $v['waiting_date']),
        ], 201);
    }
}
