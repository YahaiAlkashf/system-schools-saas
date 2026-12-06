<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveSchoolFormRecordRequest;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Services\SchoolFormRecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SchoolFormRecordController extends Controller
{
    public function __construct(private readonly SchoolFormRecordService $records)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = SchoolFormRecord::query()
            ->where('school_id', $schoolId);

        if ($department = SchoolFormDepartment::tryFrom((string) $request->input('department', ''))) {
            $baseQuery->where('department', $department->value);
        }

        if ($section = trim((string) $request->input('section', ''))) {
            $baseQuery->where('section', $section);
        }

        if ($request->boolean('only_custom', false)) {
            $baseQuery->whereNotNull('custom_template_id');
        }

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'issued' => (clone $baseQuery)->where('status', SchoolFormStatus::ISSUED->value)->count(),
            'draft' => (clone $baseQuery)->where('status', SchoolFormStatus::DRAFT->value)->count(),
        ];

        $query = (clone $baseQuery)->select([
            'id',
            'school_id',
            'created_by',
            'department',
            'section',
            'form_key',
            'custom_template_id',
            'form_code',
            'title',
            'status',
            'academic_year',
            'semester',
            'record_date',
            'subject_name',
            'is_confidential',
            'issued_at',
            'created_at',
            'updated_at',
        ]);

        $rawFormKey = trim((string) $request->input('form_key', ''));
        if (str_starts_with($rawFormKey, 'custom_')) {
            $templateId = (int) substr($rawFormKey, 7);
            if ($templateId > 0) {
                $query->where('custom_template_id', $templateId);
            }
        } elseif ($formKey = SchoolFormKey::tryFrom($rawFormKey)) {
            $query->where('form_key', $formKey->value);
        }

        if ($customTemplateId = (int) $request->input('custom_template_id', 0)) {
            $query->where('custom_template_id', $customTemplateId);
        }

        if ($status = SchoolFormStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('form_code', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%")
                    ->orWhere('record_date', 'like', "%{$search}%");
            });
        }

        $records = $query->latest()->get()->map(fn (SchoolFormRecord $record) => [
            'id' => $record->id,
            'department' => $record->department->value,
            'department_label' => $record->department->label(),
            'section' => $record->section,
            'form_key' => $record->form_key?->value ?? ($record->custom_template_id ? 'custom_' . $record->custom_template_id : null),
            'custom_template_id' => $record->custom_template_id,
            'is_custom' => $record->custom_template_id !== null,
            'form_code' => $record->form_code,
            'title' => $record->title,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'academic_year' => $record->academic_year ?? '',
            'semester' => $record->semester ?? '',
            'record_date' => $record->record_date ?? '',
            'subject_name' => $record->subject_name ?? '',
            'is_confidential' => (bool) $record->is_confidential,
            'updated_at' => $record->updated_at?->format('Y-m-d'),
        ]);

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function peopleOptions(Request $request): JsonResponse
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

        $students = Student::query()
            ->select(['id', 'name', 'classroom', 'parent_phone'])
            ->where('school_id', $schoolId)
            ->orderBy('name')
            ->get()
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'classroom' => $s->classroom ?? '',
                'parent_phone' => $s->parent_phone ?? '',
            ])
            ->values();

        return response()->json([
            'staff' => $staff,
            'students' => $students,
        ]);
    }

    public function show(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);

        return response()->json([
            'record' => $this->records->serialize($schoolFormRecord),
        ]);
    }

    public function store(SaveSchoolFormRecordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $status = SchoolFormStatus::tryFrom($validated['status'] ?? '') ?? SchoolFormStatus::DRAFT;
        $record = $this->records->save($request->user(), $validated);

        return response()->json([
            'message' => $status === SchoolFormStatus::ISSUED
                ? 'تم اعتماد وحفظ الاستمارة بنجاح.'
                : 'تم حفظ الاستمارة كمسودة بنجاح.',
            'record' => $this->records->serialize($record),
        ], 201);
    }

    public function update(SaveSchoolFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $validated = $request->validated();
        $status = SchoolFormStatus::tryFrom($validated['status'] ?? '') ?? $schoolFormRecord->status;
        $this->records->save($request->user(), $validated, $schoolFormRecord);

        return response()->json([
            'message' => $status === SchoolFormStatus::ISSUED
                ? 'تم تحديث واعتماد الاستمارة بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'record' => $this->records->serialize($schoolFormRecord),
        ]);
    }

    public function destroy(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);

        $schoolFormRecord->delete();

        return response()->json([
            'message' => 'تم حذف السجل بنجاح.',
        ]);
    }

    private function authorizeSchool(Request $request, SchoolFormRecord $record): void
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }
    }
}
