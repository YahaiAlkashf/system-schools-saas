<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AwarenessAuditAction;
use App\Enums\AwarenessAxis;
use App\Enums\AwarenessCaseStatus;
use App\Enums\AwarenessPlanStatus;
use App\Enums\AwarenessTargetGroup;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\IntellectualAwareness\DispatchBulletinRequest;
use App\Http\Requests\Principal\IntellectualAwareness\LogCrisisActionRequest;
use App\Http\Requests\Principal\IntellectualAwareness\StoreCaseRequest;
use App\Http\Requests\Principal\IntellectualAwareness\StoreScenarioRequest;
use App\Http\Requests\Principal\IntellectualAwareness\StoreSurveyRequest;
use App\Http\Requests\Principal\IntellectualAwareness\UpdateCaseRequest;
use App\Http\Requests\Principal\IntellectualAwareness\UpdatePlanWeekRequest;
use App\Models\IaAuditLog;
use App\Models\IaBulletin;
use App\Models\IaCase;
use App\Models\IaPlanWeek;
use App\Models\IaScenario;
use App\Models\IaSurvey;
use App\Services\IntellectualAwarenessSeedService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IntellectualAwarenessController extends Controller
{
    public function __construct(private readonly IntellectualAwarenessSeedService $seedService) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $school = $user->school;

        return Inertia::render('Principal/IntellectualAwareness', [
            'schoolName' => $school?->name ?? '',
            'principalName' => $user->name,
            'directorate' => $school?->education_directorate ?? '',
            'enums' => [
                'planStatuses' => collect(AwarenessPlanStatus::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
                'axes' => collect(AwarenessAxis::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
                'targetGroups' => collect(AwarenessTargetGroup::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
                'caseStatuses' => collect(AwarenessCaseStatus::cases())->map(fn ($e) => ['value' => $e->value, 'label' => $e->label()])->values(),
            ],
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $this->seedService->ensureSeededForSchool($schoolId);

        $weeks = IaPlanWeek::where('school_id', $schoolId)
            ->orderBy('week_number')
            ->get()
            ->map(fn (IaPlanWeek $w) => [
                'id' => $w->id,
                'week_number' => $w->week_number,
                'term' => $w->term,
                'axis' => $w->axis->value,
                'axis_label' => $w->axis->label(),
                'title' => $w->title,
                'owner' => $w->owner ?? '',
                'status' => $w->status->value,
                'status_label' => $w->status->label(),
                'notes' => $w->notes ?? '',
                'completed_at' => $w->completed_at?->toDateString(),
            ]);

        $scenarios = IaScenario::where('school_id', $schoolId)
            ->orderByDesc('is_custom')
            ->orderBy('id')
            ->get()
            ->map(fn (IaScenario $s) => [
                'id' => $s->id,
                'title' => $s->title,
                'stage' => $s->stage,
                'question' => $s->question,
                'takeaway' => $s->takeaway,
                'is_custom' => (bool) $s->is_custom,
            ]);

        $bulletins = IaBulletin::where('school_id', $schoolId)
            ->orderBy('sequence_no')
            ->get()
            ->map(fn (IaBulletin $b) => [
                'id' => $b->id,
                'sequence_no' => $b->sequence_no,
                'title' => $b->title,
                'body' => $b->body ?? '',
                'target_group' => $b->target_group->value,
                'target_label' => $b->target_group->label(),
                'dispatched_count' => $b->dispatched_count,
                'last_dispatched_at' => $b->last_dispatched_at?->format('Y-m-d H:i'),
            ]);

        $surveys = IaSurvey::where('school_id', $schoolId)
            ->orderBy('month_number')
            ->orderByDesc('id')
            ->get()
            ->map(fn (IaSurvey $s) => [
                'id' => $s->id,
                'month_number' => $s->month_number,
                'month_label' => $s->month_label,
                'target_group' => $s->target_group->value,
                'target_label' => $s->target_group->label(),
                'responses_count' => $s->responses_count,
                'satisfaction_pct' => $s->satisfaction_pct,
                'notes' => $s->notes ?? '',
            ]);

        $cases = IaCase::where('school_id', $schoolId)
            ->latest('id')
            ->get()
            ->map(fn (IaCase $c) => [
                'id' => $c->id,
                'case_code' => $c->case_code,
                'student_name' => $c->student_name,
                'masked_name' => "طالب/ة محجوب ({$c->case_code})",
                'grade' => $c->grade ?? '',
                'action_taken' => $c->action_taken,
                'status' => $c->status->value,
                'status_label' => $c->status->label(),
                'notes' => $c->notes ?? '',
                'created_at' => $c->created_at?->toDateString(),
            ]);

        $auditLogs = IaAuditLog::where('school_id', $schoolId)
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn (IaAuditLog $l) => [
                'id' => $l->id,
                'actor_name' => $l->actor_name,
                'actor_role' => $l->actor_role,
                'action_type' => $l->action_type->value,
                'action_label' => $l->action_type->label(),
                'details' => $l->details,
                'created_at' => $l->created_at?->format('Y-m-d H:i'),
            ]);

        $completedWeeks = $weeks->where('status', AwarenessPlanStatus::COMPLETED->value)->count();
        $totalWeeks = max(1, $weeks->count());

        return response()->json([
            'kpis' => [
                'weeks_total' => $weeks->count(),
                'weeks_completed' => $completedWeeks,
                'completion_pct' => (int) round(($completedWeeks / $totalWeeks) * 100),
                'scenarios_count' => $scenarios->count(),
                'bulletins_count' => $bulletins->count(),
                'bulletins_dispatched' => (int) $bulletins->sum('dispatched_count'),
                'surveys_count' => $surveys->count(),
                'avg_satisfaction' => $surveys->count() > 0 ? (int) round($surveys->avg('satisfaction_pct')) : 0,
                'cases_count' => $cases->count(),
                'audit_count' => $auditLogs->count(),
            ],
            'plan_weeks' => $weeks,
            'scenarios' => $scenarios,
            'bulletins' => $bulletins,
            'surveys' => $surveys,
            'cases' => $cases,
            'crisis_templates' => $this->seedService->crisisTemplates(),
            'audit_logs' => $auditLogs,
        ]);
    }

    public function updatePlanWeek(UpdatePlanWeekRequest $request, IaPlanWeek $week): JsonResponse
    {
        if ((int) $week->school_id !== (int) $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();
        $status = AwarenessPlanStatus::from($v['status']);

        $week->update([
            'status' => $status,
            'owner' => $v['owner'] ?? $week->owner,
            'notes' => $v['notes'] ?? $week->notes,
            'completed_at' => $status === AwarenessPlanStatus::COMPLETED ? ($week->completed_at ?? now()) : null,
            'updated_by' => $request->user()->id,
        ]);

        $this->seedService->logAudit(
            $request->user(),
            AwarenessAuditAction::PLAN_UPDATED,
            "تحديث الأسبوع ({$week->week_number}) إلى حالة: {$status->label()}"
        );

        return response()->json(['message' => 'تم تحديث حالة الأسبوع في خطة الوعي الفكري.']);
    }

    public function storeScenario(StoreScenarioRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $scenario = IaScenario::create([
            ...$v,
            'school_id' => $user->school_id,
            'is_custom' => true,
            'created_by' => $user->id,
        ]);

        $this->seedService->logAudit(
            $user,
            AwarenessAuditAction::SCENARIO_CREATED,
            "إضافة سيناريو صفي جديد: {$scenario->title}"
        );

        return response()->json([
            'message' => 'تمت إضافة السيناريو الفكري الصفي بنجاح.',
            'scenario' => ['id' => $scenario->id],
        ], 201);
    }

    public function dispatchBulletin(DispatchBulletinRequest $request, IaBulletin $bulletin): JsonResponse
    {
        if ((int) $bulletin->school_id !== (int) $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();
        $bulletin->increment('dispatched_count');
        $bulletin->update(['last_dispatched_at' => now()]);

        $channel = ($v['channel'] ?? 'internal') === 'whatsapp' ? 'واتساب المدرسة' : 'التعميم الداخلي';
        $this->seedService->logAudit(
            $request->user(),
            AwarenessAuditAction::BULLETIN_DISPATCHED,
            "إرسال النشرة رقم ({$bulletin->sequence_no}): {$bulletin->title} عبر {$channel}"
        );

        return response()->json([
            'message' => "تم توثيق إرسال النشرة ({$bulletin->title}) عبر {$channel}.",
            'dispatched_count' => $bulletin->fresh()->dispatched_count,
        ]);
    }

    public function storeSurvey(StoreSurveyRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $survey = IaSurvey::create([
            ...$v,
            'school_id' => $user->school_id,
            'recorded_by' => $user->id,
        ]);

        $this->seedService->logAudit(
            $user,
            AwarenessAuditAction::SURVEY_RECORDED,
            "تسجيل استبيان شهر {$survey->month_label} ({$survey->target_group->label()}) — رضا {$survey->satisfaction_pct}%"
        );

        return response()->json([
            'message' => 'تم حفظ نتيجة الاستبيان الشهري بنجاح.',
            'survey' => ['id' => $survey->id],
        ], 201);
    }

    public function storeCase(StoreCaseRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $nextSeq = IaCase::where('school_id', $user->school_id)->count() + 101;
        $code = 'CS-' . $nextSeq;
        while (IaCase::where('school_id', $user->school_id)->where('case_code', $code)->exists()) {
            $nextSeq++;
            $code = 'CS-' . $nextSeq;
        }

        $case = IaCase::create([
            ...$v,
            'school_id' => $user->school_id,
            'case_code' => $code,
            'created_by' => $user->id,
        ]);

        $this->seedService->logAudit(
            $user,
            AwarenessAuditAction::CASE_CREATED,
            "إضافة حالة سرية جديدة بالأرشيف برمز ({$case->case_code})"
        );

        return response()->json([
            'message' => "تم حفظ الحالة السرية برمز ({$case->case_code}) في الأرشيف.",
            'case' => [
                'id' => $case->id,
                'case_code' => $case->case_code,
                'masked_name' => "طالب/ة محجوب ({$case->case_code})",
            ],
        ], 201);
    }

    public function updateCase(UpdateCaseRequest $request, IaCase $case): JsonResponse
    {
        if ((int) $case->school_id !== (int) $request->user()->school_id) {
            abort(403);
        }

        $v = $request->validated();
        $case->update($v);

        $this->seedService->logAudit(
            $request->user(),
            AwarenessAuditAction::CASE_UPDATED,
            "تحديث حالة الملف السري ({$case->case_code}) إلى: {$case->fresh()->status->label()}"
        );

        return response()->json(['message' => 'تم تحديث الحالة في الأرشيف السري.']);
    }

    public function logCrisis(LogCrisisActionRequest $request): JsonResponse
    {
        $v = $request->validated();

        $this->seedService->logAudit(
            $request->user(),
            AwarenessAuditAction::CRISIS_LOGGED,
            "تفعيل قالب الأزمة ({$v['template_code']} — {$v['title']}): {$v['summary']}"
        );

        return response()->json(['message' => 'تم توثيق إجراء معالجة الأزمة الإعلامية في سجل التدقيق.'], 201);
    }

    public function exportAuditCsv(Request $request): StreamedResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $logs = IaAuditLog::where('school_id', $schoolId)->latest('id')->get();

        return response()->streamDownload(function () use ($logs) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['التاريخ والوقت', 'المنفّذ', 'الصلاحية', 'نوع الإجراء', 'التفاصيل']);
            foreach ($logs as $log) {
                fputcsv($out, [
                    $log->created_at?->format('Y-m-d H:i'),
                    $log->actor_name,
                    $log->actor_role,
                    $log->action_type->label(),
                    $log->details,
                ]);
            }
            fclose($out);
        }, 'intellectual-awareness-audit.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
