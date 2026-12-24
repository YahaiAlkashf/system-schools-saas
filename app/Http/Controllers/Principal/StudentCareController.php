<?php

namespace App\Http\Controllers\Principal;

use App\Enums\HealthConditionSeverity;
use App\Enums\IepPlanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\StoreHealthRecordRequest;
use App\Http\Requests\Principal\StoreIepPlanRequest;
use App\Http\Requests\Principal\StoreVolunteerHourRequest;
use App\Models\Student;
use App\Models\StudentHealthRecord;
use App\Models\StudentIepPlan;
use App\Models\StudentVolunteerHour;
use App\Services\EarlyWarningSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentCareController extends Controller
{
    public function __construct(private readonly EarlyWarningSyncService $earlyWarningSync) {}
    public function index(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $students = Student::where('school_id', $schoolId)
            ->orderBy('name')
            ->limit(200)
            ->get(['id', 'name', 'grade', 'classroom', 'parent_phone']);

        return Inertia::render('Principal/StudentCare', [
            'schoolName' => $request->user()->school?->name ?? '',
            'principalName' => $request->user()->name ?? '',
            'students' => $students,
            'severities' => collect(HealthConditionSeverity::cases())->map(fn (HealthConditionSeverity $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
            'iepStatuses' => collect(IepPlanStatus::cases())->map(fn (IepPlanStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $volunteers = StudentVolunteerHour::where('school_id', $schoolId)
            ->latest('activity_date')
            ->latest('id')
            ->get();

        $totalsByStudent = $volunteers->groupBy('student_name')->map(fn ($g) => (int) $g->sum('hours'));

        $health = StudentHealthRecord::with('latestEarlyWarning')
            ->where('school_id', $schoolId)
            ->latest('id')
            ->get();

        $ieps = StudentIepPlan::where('school_id', $schoolId)
            ->latest('id')
            ->get();

        return response()->json([
            'summary' => [
                'total_volunteer_hours' => (int) $volunteers->sum('hours'),
                'completed_40h_students' => $totalsByStudent->filter(fn ($h) => $h >= 40)->count(),
                'health_cases' => $health->count(),
                'critical_health_cases' => $health->whereIn('severity', [HealthConditionSeverity::HIGH, HealthConditionSeverity::CRITICAL])->count(),
                'nabbih_linked_health_cases' => $health->filter(fn (StudentHealthRecord $h) => $h->latestEarlyWarning !== null)->count(),
                'active_ieps' => $ieps->where('status', IepPlanStatus::ACTIVE)->count(),
            ],
            'volunteers' => $volunteers->map(fn (StudentVolunteerHour $v) => [
                'id' => $v->id,
                'student_name' => $v->student_name,
                'classroom_name' => $v->classroom_name ?? '',
                'activity_title' => $v->activity_title,
                'organization_name' => $v->organization_name ?? '',
                'hours' => $v->hours,
                'student_total_hours' => $totalsByStudent->get($v->student_name, $v->hours),
                'activity_date' => $v->activity_date?->toDateString(),
                'certificate_code' => $v->certificate_code ?? '',
            ]),
            'health_records' => $health->map(function (StudentHealthRecord $h) {
                $warning = $h->latestEarlyWarning;

                return [
                    'id' => $h->id,
                    'student_name' => $h->student_name,
                    'classroom_name' => $h->classroom_name ?? '',
                    'condition_name' => $h->condition_name,
                    'severity' => $h->severity->value,
                    'severity_label' => $h->severity->label(),
                    'emergency_protocol' => $h->emergency_protocol ?? '',
                    'emergency_phone' => $h->emergency_phone ?? '',
                    'last_visit_date' => $h->last_visit_date?->toDateString(),
                    'in_nabbih' => $warning !== null,
                    'nabbih_warning_id' => $warning?->id,
                    'nabbih_status' => $warning?->status?->value,
                    'nabbih_status_label' => $warning?->status?->label(),
                    'nabbih_risk_label' => $warning?->risk_level?->label(),
                ];
            }),
            'iep_plans' => $ieps->map(fn (StudentIepPlan $p) => [
                'id' => $p->id,
                'student_name' => $p->student_name,
                'classroom_name' => $p->classroom_name ?? '',
                'support_category' => $p->support_category,
                'individual_goals' => $p->individual_goals,
                'accommodations' => $p->accommodations ?? '',
                'specialist_name' => $p->specialist_name ?? '',
                'progress_pct' => $p->progress_pct,
                'status' => $p->status->value,
                'status_label' => $p->status->label(),
            ]),
        ]);
    }

    public function storeVolunteer(StoreVolunteerHourRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();
        $seq = StudentVolunteerHour::withTrashed()->where('school_id', $user->school_id)->count() + 1;
        $code = sprintf('VOL-%d-%s-%04d', $user->school_id, now()->format('Y'), $seq);

        $row = StudentVolunteerHour::create([
            'school_id' => $user->school_id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'activity_title' => trim($v['activity_title']),
            'organization_name' => $v['organization_name'] ?? null,
            'hours' => (int) $v['hours'],
            'activity_date' => $v['activity_date'],
            'certificate_code' => $code,
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم توثيق الساعات التطوعية وإصدار رمز الشهادة بنجاح.',
            'volunteer' => ['id' => $row->id, 'certificate_code' => $row->certificate_code],
        ], 201);
    }

    public function destroyVolunteer(Request $request, StudentVolunteerHour $volunteer): JsonResponse
    {
        if ($volunteer->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $volunteer->delete();

        return response()->json(['message' => 'تم حذف سجل التطوع.']);
    }

    public function storeHealth(StoreHealthRecordRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $row = StudentHealthRecord::create([
            'school_id' => $user->school_id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'condition_name' => trim($v['condition_name']),
            'severity' => $v['severity'],
            'emergency_protocol' => $v['emergency_protocol'] ?? null,
            'emergency_phone' => $v['emergency_phone'] ?? null,
            'last_visit_date' => $v['last_visit_date'] ?? now()->toDateString(),
            'notes' => $v['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        $warning = null;
        if ($this->earlyWarningSync->isAutoEscalatable($row->severity)) {
            $warning = $this->earlyWarningSync->createFromHealthRecord($row, $user->id);
        }

        return response()->json([
            'message' => $warning
                ? 'تم حفظ الحالة الصحية في العيادة ورفع تنبيه تلقائي في نظام «نَبِّهْ» للإنذار المبكر.'
                : 'تم حفظ الحالة الصحية في سجل العيادة المدرسية.',
            'health' => ['id' => $row->id],
            'auto_escalated_to_nabbih' => $warning !== null,
            'nabbih_warning_id' => $warning?->id,
        ], 201);
    }

    public function escalateHealthToNabbih(Request $request, StudentHealthRecord $health): JsonResponse
    {
        if ($health->school_id !== $request->user()->school_id) {
            abort(403);
        }

        $warning = $this->earlyWarningSync->createFromHealthRecord($health, $request->user()->id);

        if (! $warning) {
            return response()->json([
                'message' => 'هذه الحالة الصحية مرتبطة بالفعل بتنبيه في نظام «نَبِّهْ».',
            ], 422);
        }

        return response()->json([
            'message' => 'تم تحويل الحالة الصحية إلى نظام «نَبِّهْ» للإنذار المبكر بنجاح.',
            'warning_id' => $warning->id,
        ], 201);
    }

    public function destroyHealth(Request $request, StudentHealthRecord $health): JsonResponse
    {
        if ($health->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $health->delete();

        return response()->json(['message' => 'تم حذف السجل الصحي.']);
    }

    public function storeIep(StoreIepPlanRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $row = StudentIepPlan::create([
            'school_id' => $user->school_id,
            'student_id' => $v['student_id'] ?? null,
            'student_name' => trim($v['student_name']),
            'classroom_name' => $v['classroom_name'] ?? null,
            'support_category' => trim($v['support_category']),
            'individual_goals' => trim($v['individual_goals']),
            'accommodations' => $v['accommodations'] ?? null,
            'specialist_name' => $v['specialist_name'] ?? null,
            'progress_pct' => (int) ($v['progress_pct'] ?? 0),
            'status' => $v['status'],
            'created_by' => $user->id,
        ]);

        return response()->json([
            'message' => 'تم حفظ الخطة التربوية الفردية (IEP) بنجاح.',
            'iep' => ['id' => $row->id],
        ], 201);
    }

    public function destroyIep(Request $request, StudentIepPlan $iep): JsonResponse
    {
        if ($iep->school_id !== $request->user()->school_id) {
            abort(403);
        }
        $iep->delete();

        return response()->json(['message' => 'تم حذف الخطة الفردية.']);
    }
}
