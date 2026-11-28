<?php

namespace App\Http\Controllers\Principal;

use App\Enums\OperationalPlanStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveOperationalPlanRequest;
use App\Models\OperationalPlan;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OperationalPlanController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/PlanningGovernance/OperationalPlan');
        }

        $schoolId = $request->user()->school_id;

        $query = OperationalPlan::query()
            ->select([
                'id',
                'school_id',
                'created_by',
                'academic_year',
                'title',
                'status',
                'principal_name',
                'goals_count',
                'programs_count',
                'approved_at',
                'created_at',
                'updated_at',
            ])
            ->where('school_id', $schoolId);

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('academic_year', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('principal_name', 'like', "%{$search}%");
            });
        }

        if ($status = OperationalPlanStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        $baseCount = OperationalPlan::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseCount)->count(),
            'approved' => (clone $baseCount)->where('status', OperationalPlanStatus::APPROVED->value)->count(),
            'draft' => (clone $baseCount)->where('status', OperationalPlanStatus::DRAFT->value)->count(),
        ];

        $plans = $query->latest()->get()->map(fn (OperationalPlan $plan) => [
            'id' => $plan->id,
            'academicYear' => $plan->academic_year,
            'title' => $plan->title,
            'status' => $plan->status->value,
            'statusLabel' => $plan->status->label(),
            'principalName' => $plan->principal_name ?? '',
            'goalsCount' => $plan->goals_count,
            'programsCount' => $plan->programs_count,
            'updatedAt' => $plan->updated_at?->format('Y-m-d'),
        ]);

        return response()->json([
            'plans' => $plans,
            'counts' => $counts,
        ]);
    }

    public function defaults(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $teachers = User::query()
            ->with('teacher')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => 'tch-user-' . $u->id,
                'name' => $u->name,
                'civilId' => $u->teacher?->national_id ?? '',
                'jobTitle' => $u->teacher?->job_title ?? 'معلم ممارس',
                'currentWork' => $u->teacher?->current_work ?? 'معلم',
                'specialty' => $u->teacher?->specialty ?? ($u->teacher?->subject ?? ''),
                'qualificationDate' => $u->teacher?->qualification_date ?? '',
                'license' => $u->teacher?->professional_license ?? 'نعم',
            ])
            ->values();

        $studentsCount = Student::where('school_id', $schoolId)->count();

        return response()->json([
            'teachers' => $teachers,
            'teachersCount' => $teachers->count(),
            'studentsCount' => $studentsCount,
        ]);
    }

    public function staffOptions(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $staff = User::query()
            ->select(['id', 'name', 'role'])
            ->where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::ADMIN_STAFF->value,
                UserRole::TEACHER->value,
            ])
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'role' => $u->role instanceof UserRole ? $u->role->label() : (string) $u->role,
            ])
            ->values();

        return response()->json(['staff' => $staff]);
    }

    public function show(Request $request, OperationalPlan $operationalPlan): JsonResponse
    {
        $this->authorizeSchool($request, $operationalPlan);

        return response()->json([
            'plan' => $this->serializeFullPlan($operationalPlan),
        ]);
    }

    public function store(SaveOperationalPlanRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $status = OperationalPlanStatus::tryFrom($validated['status'] ?? '') ?? OperationalPlanStatus::DRAFT;
        [$goalsCount, $programsCount] = $this->countGoalsAndPrograms($validated['goals'] ?? []);

        $plan = OperationalPlan::create([
            'school_id' => $request->user()->school_id,
            'created_by' => $request->user()->id,
            'academic_year' => $validated['academic_year'],
            'title' => $validated['title'],
            'status' => $status,
            'principal_name' => $validated['school_info']['principalName'] ?? $request->user()->name,
            'goals_count' => $goalsCount,
            'programs_count' => $programsCount,
            'school_info' => $validated['school_info'] ?? [],
            'general_data' => $validated['general_data'] ?? [],
            'admin_staff' => $validated['admin_staff'] ?? [],
            'teachers' => $validated['teachers'] ?? [],
            'identity' => $validated['identity'] ?? [],
            'committee' => $validated['committee'] ?? [],
            'swot' => $validated['swot'] ?? [],
            'goals' => $validated['goals'] ?? [],
            'approved_at' => $status === OperationalPlanStatus::APPROVED ? now() : null,
        ]);

        return response()->json([
            'message' => $status === OperationalPlanStatus::APPROVED
                ? 'تم اعتماد وحفظ الخطة التشغيلية بنجاح.'
                : 'تم حفظ الخطة التشغيلية كمسودة بنجاح.',
            'plan' => $this->serializeFullPlan($plan),
        ], 201);
    }

    public function update(SaveOperationalPlanRequest $request, OperationalPlan $operationalPlan): JsonResponse
    {
        $validated = $request->validated();
        $status = OperationalPlanStatus::tryFrom($validated['status'] ?? '') ?? $operationalPlan->status;
        [$goalsCount, $programsCount] = $this->countGoalsAndPrograms($validated['goals'] ?? []);

        $approvedAt = $operationalPlan->approved_at;
        if ($status === OperationalPlanStatus::APPROVED && ! $approvedAt) {
            $approvedAt = now();
        } elseif ($status === OperationalPlanStatus::DRAFT) {
            $approvedAt = null;
        }

        $operationalPlan->update([
            'academic_year' => $validated['academic_year'],
            'title' => $validated['title'],
            'status' => $status,
            'principal_name' => $validated['school_info']['principalName'] ?? $operationalPlan->principal_name,
            'goals_count' => $goalsCount,
            'programs_count' => $programsCount,
            'school_info' => $validated['school_info'] ?? $operationalPlan->school_info,
            'general_data' => $validated['general_data'] ?? $operationalPlan->general_data,
            'admin_staff' => $validated['admin_staff'] ?? $operationalPlan->admin_staff,
            'teachers' => $validated['teachers'] ?? $operationalPlan->teachers,
            'identity' => $validated['identity'] ?? $operationalPlan->identity,
            'committee' => $validated['committee'] ?? $operationalPlan->committee,
            'swot' => $validated['swot'] ?? $operationalPlan->swot,
            'goals' => $validated['goals'] ?? $operationalPlan->goals,
            'approved_at' => $approvedAt,
        ]);

        return response()->json([
            'message' => $status === OperationalPlanStatus::APPROVED
                ? 'تم تحديث واعتماد الخطة التشغيلية بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'plan' => $this->serializeFullPlan($operationalPlan),
        ]);
    }

    public function destroy(Request $request, OperationalPlan $operationalPlan): JsonResponse
    {
        $this->authorizeSchool($request, $operationalPlan);

        $operationalPlan->delete();

        return response()->json([
            'message' => 'تم حذف الخطة التشغيلية بنجاح.',
        ]);
    }

    private function authorizeSchool(Request $request, OperationalPlan $plan): void
    {
        if ($plan->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذه الخطة التشغيلية.');
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $goals
     * @return array{0: int, 1: int}
     */
    private function countGoalsAndPrograms(array $goals): array
    {
        $goalsCount = count($goals);
        $programsCount = 0;
        foreach ($goals as $goal) {
            if (isset($goal['programs']) && is_array($goal['programs'])) {
                $programsCount += count($goal['programs']);
            }
        }

        return [$goalsCount, $programsCount];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeFullPlan(OperationalPlan $plan): array
    {
        return [
            'id' => $plan->id,
            'academicYear' => $plan->academic_year,
            'title' => $plan->title,
            'status' => $plan->status->value,
            'statusLabel' => $plan->status->label(),
            'principalName' => $plan->principal_name ?? '',
            'goalsCount' => $plan->goals_count,
            'programsCount' => $plan->programs_count,
            'schoolInfo' => $plan->school_info ?? [],
            'generalData' => $plan->general_data ?? [],
            'adminStaff' => $plan->admin_staff ?? [],
            'teachers' => $plan->teachers ?? [],
            'identity' => $plan->identity ?? [],
            'committee' => $plan->committee ?? [],
            'swot' => $plan->swot ?? [],
            'goals' => $plan->goals ?? [],
            'approvedAt' => $plan->approved_at?->toIso8601String(),
            'updatedAt' => $plan->updated_at?->format('Y-m-d'),
        ];
    }
}
