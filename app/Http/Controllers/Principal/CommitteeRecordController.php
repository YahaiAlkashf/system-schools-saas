<?php

namespace App\Http\Controllers\Principal;

use App\Enums\CommitteeStatus;
use App\Enums\CommitteeTemplateKey;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveCommitteeRecordRequest;
use App\Models\CommitteeRecord;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommitteeRecordController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/PlanningGovernance/CouncilsCommittees');
        }

        $schoolId = $request->user()->school_id;

        $query = CommitteeRecord::query()
            ->select([
                'id',
                'school_id',
                'created_by',
                'template_key',
                'title',
                'academic_year',
                'status',
                'principal_name',
                'members_count',
                'issued_at',
                'created_at',
                'updated_at',
            ])
            ->where('school_id', $schoolId);

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%")
                    ->orWhere('principal_name', 'like', "%{$search}%");
            });
        }

        if ($status = CommitteeStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($templateKey = CommitteeTemplateKey::tryFrom((string) $request->input('template_key', ''))) {
            $query->where('template_key', $templateKey->value);
        }

        $baseCount = CommitteeRecord::query()->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseCount)->count(),
            'issued' => (clone $baseCount)->where('status', CommitteeStatus::ISSUED->value)->count(),
            'draft' => (clone $baseCount)->where('status', CommitteeStatus::DRAFT->value)->count(),
        ];

        $records = $query->latest()->get()->map(fn (CommitteeRecord $record) => [
            'id' => $record->id,
            'template_key' => $record->template_key->value,
            'template_label' => $record->template_key->label(),
            'title' => $record->title,
            'academic_year' => $record->academic_year,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'principal_name' => $record->principal_name ?? '',
            'members_count' => $record->members_count,
            'updated_at' => $record->updated_at?->format('Y-m-d'),
        ]);

        return response()->json([
            'records' => $records,
            'counts' => $counts,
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

    public function show(Request $request, CommitteeRecord $committeeRecord): JsonResponse
    {
        $this->authorizeSchool($request, $committeeRecord);

        return response()->json([
            'record' => $this->serializeFullRecord($committeeRecord),
        ]);
    }

    public function store(SaveCommitteeRecordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $status = CommitteeStatus::tryFrom($validated['status'] ?? '') ?? CommitteeStatus::DRAFT;
        $members = $validated['members'] ?? [];
        $duties = array_values(array_filter(array_map('trim', $validated['duties'] ?? []), fn ($d) => $d !== ''));

        $record = CommitteeRecord::create([
            'school_id' => $request->user()->school_id,
            'created_by' => $request->user()->id,
            'template_key' => $validated['template_key'],
            'title' => $validated['title'],
            'academic_year' => $validated['academic_year'],
            'status' => $status,
            'school_name' => $validated['school_name'] ?? null,
            'region_name' => $validated['region_name'] ?? null,
            'principal_name' => $validated['principal_name'] ?? $request->user()->name,
            'members_count' => count($members),
            'members' => $members,
            'duties' => $duties,
            'issued_at' => $status === CommitteeStatus::ISSUED ? now() : null,
        ]);

        return response()->json([
            'message' => $status === CommitteeStatus::ISSUED
                ? 'تم اعتماد وحفظ قرار تشكيل اللجنة بنجاح.'
                : 'تم حفظ قرار التشكيل كمسودة بنجاح.',
            'record' => $this->serializeFullRecord($record),
        ], 201);
    }

    public function update(SaveCommitteeRecordRequest $request, CommitteeRecord $committeeRecord): JsonResponse
    {
        $validated = $request->validated();
        $status = CommitteeStatus::tryFrom($validated['status'] ?? '') ?? $committeeRecord->status;
        $members = $validated['members'] ?? [];
        $duties = array_values(array_filter(array_map('trim', $validated['duties'] ?? []), fn ($d) => $d !== ''));

        $issuedAt = $committeeRecord->issued_at;
        if ($status === CommitteeStatus::ISSUED && ! $issuedAt) {
            $issuedAt = now();
        } elseif ($status === CommitteeStatus::DRAFT) {
            $issuedAt = null;
        }

        $committeeRecord->update([
            'template_key' => $validated['template_key'],
            'title' => $validated['title'],
            'academic_year' => $validated['academic_year'],
            'status' => $status,
            'school_name' => $validated['school_name'] ?? $committeeRecord->school_name,
            'region_name' => $validated['region_name'] ?? $committeeRecord->region_name,
            'principal_name' => $validated['principal_name'] ?? $committeeRecord->principal_name,
            'members_count' => count($members),
            'members' => $members,
            'duties' => $duties,
            'issued_at' => $issuedAt,
        ]);

        return response()->json([
            'message' => $status === CommitteeStatus::ISSUED
                ? 'تم تحديث واعتماد قرار تشكيل اللجنة بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'record' => $this->serializeFullRecord($committeeRecord),
        ]);
    }

    public function destroy(Request $request, CommitteeRecord $committeeRecord): JsonResponse
    {
        $this->authorizeSchool($request, $committeeRecord);

        $committeeRecord->delete();

        return response()->json([
            'message' => 'تم حذف سجل اللجنة بنجاح.',
        ]);
    }

    private function authorizeSchool(Request $request, CommitteeRecord $record): void
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeFullRecord(CommitteeRecord $record): array
    {
        return [
            'id' => $record->id,
            'template_key' => $record->template_key->value,
            'template_label' => $record->template_key->label(),
            'title' => $record->title,
            'academic_year' => $record->academic_year,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'school_name' => $record->school_name ?? '',
            'region_name' => $record->region_name ?? '',
            'principal_name' => $record->principal_name ?? '',
            'members_count' => $record->members_count,
            'members' => $record->members ?? [],
            'duties' => $record->duties ?? [],
            'issued_at' => $record->issued_at?->toIso8601String(),
            'updated_at' => $record->updated_at?->format('Y-m-d'),
        ];
    }
}
