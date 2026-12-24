<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveSchoolFormRecordRequest;
use App\Models\SchoolFormRecord;
use App\Models\Student;
use App\Models\User;
use App\Services\SchoolNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FormRecordController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $schoolId = $user->school_id;

        $baseQuery = SchoolFormRecord::query()
            ->where('school_id', $schoolId);

        if ($rawKeys = trim((string) $request->input('form_keys', ''))) {
            $keys = array_filter(array_map('trim', explode(',', $rawKeys)));
            if (! empty($keys)) {
                $baseQuery->whereIn('form_key', $keys);
            }
        } else {
            if ($department = SchoolFormDepartment::tryFrom((string) $request->input('department', ''))) {
                $baseQuery->where('department', $department->value);
            }
            if ($section = trim((string) $request->input('section', ''))) {
                $baseQuery->where('section', $section);
            }
        }

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'issued' => (clone $baseQuery)->where('status', SchoolFormStatus::ISSUED->value)->count(),
            'pending_approval' => (clone $baseQuery)->where('status', SchoolFormStatus::PENDING_APPROVAL->value)->count(),
            'returned' => (clone $baseQuery)->where('status', SchoolFormStatus::RETURNED->value)->count(),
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
            'review_notes',
            'submitted_at',
            'approved_at',
            'issued_at',
            'created_at',
            'updated_at',
        ]);

        if ($rawFormKey = trim((string) $request->input('form_key', ''))) {
            if ($formKey = SchoolFormKey::tryFrom($rawFormKey)) {
                $query->where('form_key', $formKey->value);
            }
        }

        if ($status = SchoolFormStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('form_code', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhere('record_date', 'like', "%{$search}%");
            });
        }

        $records = $query->latest()->get()->map(fn (SchoolFormRecord $record) => [
            'id' => $record->id,
            'department' => $record->department->value,
            'department_label' => $record->department->label(),
            'section' => $record->section,
            'form_key' => $record->form_key?->value,
            'custom_template_id' => $record->custom_template_id,
            'is_custom' => false,
            'form_code' => $record->form_code,
            'title' => $record->title,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'academic_year' => $record->academic_year ?? '',
            'semester' => $record->semester ?? '',
            'record_date' => $record->record_date ?? '',
            'subject_name' => $record->subject_name ?? '',
            'is_confidential' => (bool) $record->is_confidential,
            'review_notes' => $record->review_notes ?? '',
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
            ->with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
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
                'role' => $u->role instanceof UserRole ? $u->role->value : (string) $u->role,
                'role_label' => match ($u->role) {
                    UserRole::PRINCIPAL => 'مدير المدرسة',
                    UserRole::VICE_PRINCIPAL => 'وكيل المدرسة',
                    UserRole::COUNSELOR => 'موجه طلابي',
                    UserRole::ADMIN_STAFF => $u->administrativeStaff?->job_title ?: 'مساعد إداري',
                    UserRole::TEACHER => 'معلم',
                    default => 'منسوب',
                },
                'subject' => $u->teacher?->subject ?? '',
                'phone' => $u->phone ?? '',
                'national_id' => $u->teacher?->national_id
                    ?? $u->vicePrincipal?->national_id
                    ?? $u->counselor?->national_id
                    ?? $u->administrativeStaff?->national_id
                    ?? '',
            ])
            ->values();

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('classroom')
            ->orderBy('name')
            ->get()
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'grade' => $s->grade ?? '',
                'classroom' => $s->classroom ?? '',
                'parent_phone' => $s->parent_phone ?? '',
                'national_id' => $s->national_id ?? '',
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
            'record' => $this->serializeFullRecord($schoolFormRecord),
        ]);
    }

    public function store(SaveSchoolFormRecordRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $formKey = SchoolFormKey::from($validated['form_key']);

        $requestedStatus = SchoolFormStatus::tryFrom($validated['status'] ?? '') ?? SchoolFormStatus::DRAFT;
        // Vice Principals submit for Principal approval instead of self-issuing
        $status = $requestedStatus === SchoolFormStatus::ISSUED
            ? SchoolFormStatus::PENDING_APPROVAL
            : $requestedStatus;

        $isSubmitting = $status === SchoolFormStatus::PENDING_APPROVAL;

        $record = SchoolFormRecord::create([
            'school_id' => $user->school_id,
            'created_by' => $user->id,
            'department' => $formKey->department()->value,
            'section' => $formKey->section(),
            'form_key' => $formKey->value,
            'form_code' => $formKey->code(),
            'title' => trim((string) ($validated['title'] ?? '')) ?: $formKey->label(),
            'status' => $status,
            'academic_year' => $validated['academic_year'] ?? null,
            'semester' => $validated['semester'] ?? null,
            'record_date' => $validated['record_date'] ?? null,
            'subject_name' => $validated['subject_name'] ?? null,
            'is_confidential' => $formKey->isConfidential(),
            'header_meta' => $validated['header_meta'] ?? [],
            'payload' => $validated['payload'] ?? [],
            'submitted_by' => $isSubmitting ? $user->id : null,
            'submitted_at' => $isSubmitting ? now() : null,
            'submitter_signature' => $isSubmitting ? $user->signature_data : null,
        ]);

        if ($isSubmitting) {
            app(SchoolNotificationService::class)->notifyPrincipalsOfFormSubmission($record, $user);
        }

        return response()->json([
            'message' => $isSubmitting
                ? 'تم رفع الاستمارة لمدير المدرسة للاعتماد بنجاح.'
                : 'تم حفظ الاستمارة كمسودة بنجاح.',
            'record' => $this->serializeFullRecord($record),
        ], 201);
    }

    public function update(SaveSchoolFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);

        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'لا يمكن تعديل استمارة تم اعتمادها نهائياً من مدير المدرسة.',
            ], 422);
        }

        $user = $request->user();
        $validated = $request->validated();
        $requestedStatus = SchoolFormStatus::tryFrom($validated['status'] ?? '') ?? $schoolFormRecord->status;
        $status = $requestedStatus === SchoolFormStatus::ISSUED
            ? SchoolFormStatus::PENDING_APPROVAL
            : $requestedStatus;

        $isSubmitting = $status === SchoolFormStatus::PENDING_APPROVAL;

        $schoolFormRecord->update([
            'title' => trim((string) ($validated['title'] ?? '')) ?: $schoolFormRecord->title,
            'status' => $status,
            'academic_year' => $validated['academic_year'] ?? $schoolFormRecord->academic_year,
            'semester' => $validated['semester'] ?? $schoolFormRecord->semester,
            'record_date' => $validated['record_date'] ?? $schoolFormRecord->record_date,
            'subject_name' => $validated['subject_name'] ?? $schoolFormRecord->subject_name,
            'header_meta' => $validated['header_meta'] ?? $schoolFormRecord->header_meta,
            'payload' => $validated['payload'] ?? $schoolFormRecord->payload,
            'submitted_by' => $isSubmitting ? $user->id : $schoolFormRecord->submitted_by,
            'submitted_at' => $isSubmitting ? now() : $schoolFormRecord->submitted_at,
            'submitter_signature' => $isSubmitting ? ($user->signature_data ?: $schoolFormRecord->submitter_signature) : $schoolFormRecord->submitter_signature,
            'review_notes' => $isSubmitting ? null : $schoolFormRecord->review_notes,
        ]);

        if ($isSubmitting) {
            app(SchoolNotificationService::class)->notifyPrincipalsOfFormSubmission($schoolFormRecord, $user);
        }

        return response()->json([
            'message' => $isSubmitting
                ? 'تم رفع الاستمارة لمدير المدرسة للاعتماد بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'record' => $this->serializeFullRecord($schoolFormRecord->fresh()),
        ]);
    }

    public function destroy(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeSchool($request, $schoolFormRecord);

        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'لا يمكن حذف استمارة معتمدة نهائياً.',
            ], 422);
        }

        $schoolFormRecord->delete();

        return response()->json([
            'message' => 'تم حذف المسودة بنجاح.',
        ]);
    }

    private function authorizeSchool(Request $request, SchoolFormRecord $record): void
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeFullRecord(SchoolFormRecord $record): array
    {
        return [
            'id' => $record->id,
            'department' => $record->department->value,
            'department_label' => $record->department->label(),
            'section' => $record->section,
            'form_key' => $record->form_key?->value,
            'custom_template_id' => $record->custom_template_id,
            'form_code' => $record->form_code,
            'title' => $record->title,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'academic_year' => $record->academic_year ?? '',
            'semester' => $record->semester ?? '',
            'record_date' => $record->record_date ?? '',
            'subject_name' => $record->subject_name ?? '',
            'is_confidential' => (bool) $record->is_confidential,
            'header_meta' => $record->header_meta ?? [],
            'payload' => $record->payload ?? [],
            'review_notes' => $record->review_notes ?? '',
            'submitter_signature' => $record->submitter_signature,
            'submitted_at' => $record->submitted_at?->format('Y-m-d H:i'),
            'approved_at' => $record->approved_at?->format('Y-m-d H:i'),
            'issued_at' => $record->issued_at?->format('Y-m-d H:i'),
            'updated_at' => $record->updated_at?->format('Y-m-d'),
        ];
    }
}
