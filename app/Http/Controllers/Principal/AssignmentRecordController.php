<?php

namespace App\Http\Controllers\Principal;

use App\Enums\AssignmentStatus;
use App\Enums\AssignmentTemplateKey;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveAssignmentRecordRequest;
use App\Models\AssignmentRecord;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentRecordController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/TaskAssignments/Index');
        }

        $schoolId = $request->user()->school_id;

        $query = AssignmentRecord::query()
            ->with('creator:id,name')
            ->where('school_id', $schoolId);

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('assignee_name', 'like', "%{$search}%")
                    ->orWhere('national_id', 'like', "%{$search}%")
                    ->orWhere('template_key', 'like', "%{$search}%")
                    ->orWhere('school_name', 'like', "%{$search}%");
            });
        }

        if ($status = AssignmentStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($templateKey = AssignmentTemplateKey::tryFrom((string) $request->input('template_key', ''))) {
            $query->where('template_key', $templateKey->value);
        }

        $baseCountQuery = AssignmentRecord::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseCountQuery)->count(),
            'draft' => (clone $baseCountQuery)->where('status', AssignmentStatus::DRAFT->value)->count(),
            'issued' => (clone $baseCountQuery)->where('status', AssignmentStatus::ISSUED->value)->count(),
        ];

        $records = $query->latest()->get()->map(fn (AssignmentRecord $record) => $this->serializeRecord($record));

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function staffOptions(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $staff = User::query()
            ->with('teacher:id,user_id,national_id')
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
                'national_id' => $u->teacher?->national_id ?? '',
            ])
            ->values();

        return response()->json(['staff' => $staff]);
    }

    public function store(SaveAssignmentRecordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $status = AssignmentStatus::tryFrom($validated['status'] ?? '') ?? AssignmentStatus::DRAFT;

        $record = AssignmentRecord::create([
            'school_id' => $request->user()->school_id,
            'created_by' => $request->user()->id,
            'assignee_user_id' => $validated['assignee_user_id'] ?? null,
            'template_key' => $validated['template_key'],
            'status' => $status,
            'assignee_name' => $validated['assignee_name'] ?? null,
            'national_id' => $validated['national_id'] ?? null,
            'issue_day' => $validated['issue_day'] ?? null,
            'issue_date' => $validated['issue_date'] ?? null,
            'academic_year' => $validated['academic_year'] ?? null,
            'duration' => $validated['duration'] ?? null,
            'region_name' => $validated['region_name'] ?? null,
            'school_name' => $validated['school_name'] ?? null,
            'principal_name' => $validated['principal_name'] ?? null,
            'payload' => $validated['payload'] ?? null,
            'issued_at' => $status === AssignmentStatus::ISSUED ? now() : null,
        ]);

        $record->load('creator:id,name');

        return response()->json([
            'message' => $status === AssignmentStatus::ISSUED
                ? 'تم اعتماد وحفظ قرار التكليف بنجاح.'
                : 'تم حفظ التكليف كمسودة بنجاح.',
            'record' => $this->serializeRecord($record),
        ], 201);
    }

    public function show(Request $request, AssignmentRecord $assignmentRecord): JsonResponse
    {
        $this->authorizeSchool($request, $assignmentRecord);

        $assignmentRecord->load('creator:id,name');

        return response()->json([
            'record' => $this->serializeRecord($assignmentRecord),
        ]);
    }

    public function update(SaveAssignmentRecordRequest $request, AssignmentRecord $assignmentRecord): JsonResponse
    {
        $validated = $request->validated();
        $status = AssignmentStatus::tryFrom($validated['status'] ?? '') ?? $assignmentRecord->status;

        $issuedAt = $assignmentRecord->issued_at;
        if ($status === AssignmentStatus::ISSUED && ! $issuedAt) {
            $issuedAt = now();
        } elseif ($status === AssignmentStatus::DRAFT) {
            $issuedAt = null;
        }

        $assignmentRecord->update([
            'assignee_user_id' => $validated['assignee_user_id'] ?? $assignmentRecord->assignee_user_id,
            'template_key' => $validated['template_key'],
            'status' => $status,
            'assignee_name' => $validated['assignee_name'] ?? null,
            'national_id' => $validated['national_id'] ?? null,
            'issue_day' => $validated['issue_day'] ?? null,
            'issue_date' => $validated['issue_date'] ?? null,
            'academic_year' => $validated['academic_year'] ?? null,
            'duration' => $validated['duration'] ?? null,
            'region_name' => $validated['region_name'] ?? null,
            'school_name' => $validated['school_name'] ?? null,
            'principal_name' => $validated['principal_name'] ?? null,
            'payload' => $validated['payload'] ?? $assignmentRecord->payload,
            'issued_at' => $issuedAt,
        ]);

        $assignmentRecord->load('creator:id,name');

        return response()->json([
            'message' => $status === AssignmentStatus::ISSUED
                ? 'تم تحديث واعتماد قرار التكليف بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'record' => $this->serializeRecord($assignmentRecord),
        ]);
    }

    public function destroy(Request $request, AssignmentRecord $assignmentRecord): JsonResponse
    {
        $this->authorizeSchool($request, $assignmentRecord);

        $assignmentRecord->delete();

        return response()->json([
            'message' => 'تم حذف سجل التكليف بنجاح.',
        ]);
    }

    private function authorizeSchool(Request $request, AssignmentRecord $record): void
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا التكليف.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeRecord(AssignmentRecord $record): array
    {
        return [
            'id' => $record->id,
            'school_id' => $record->school_id,
            'created_by' => $record->created_by,
            'creator_name' => $record->creator?->name,
            'assignee_user_id' => $record->assignee_user_id,
            'template_key' => $record->template_key->value,
            'template_label' => $record->template_key->label(),
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'assignee_name' => $record->assignee_name ?? '',
            'national_id' => $record->national_id ?? '',
            'issue_day' => $record->issue_day ?? '',
            'issue_date' => $record->issue_date ?? '',
            'academic_year' => $record->academic_year ?? '',
            'duration' => $record->duration ?? '',
            'region_name' => $record->region_name ?? '',
            'school_name' => $record->school_name ?? '',
            'principal_name' => $record->principal_name ?? '',
            'payload' => $record->payload ?? [],
            'issued_at' => $record->issued_at?->toIso8601String(),
            'created_at' => $record->created_at?->format('Y-m-d H:i'),
            'updated_at' => $record->updated_at?->format('Y-m-d H:i'),
        ];
    }
}
