<?php

namespace App\Http\Controllers\AdminStaff;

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
            ->where('school_id', $schoolId)
            ->where(function ($q) use ($user) {
                $q->where('created_by', $user->id)
                    ->orWhere('submitted_by', $user->id);
            });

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

        $query = (clone $baseQuery);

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
            ->where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'role'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'role' => $u->role instanceof UserRole ? $u->role->label() : (string) $u->role,
            ]);

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('name')
            ->get(['id', 'name', 'grade', 'classroom'])
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'grade' => $s->grade ?? '',
                'classroom' => $s->classroom ?? '',
            ]);

        return response()->json([
            'staff' => $staff,
            'students' => $students,
        ]);
    }

    public function show(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        if ($schoolFormRecord->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }

        return response()->json([
            'record' => [
                'id' => $schoolFormRecord->id,
                'department' => $schoolFormRecord->department->value,
                'section' => $schoolFormRecord->section,
                'form_key' => $schoolFormRecord->form_key?->value,
                'custom_template_id' => $schoolFormRecord->custom_template_id,
                'form_code' => $schoolFormRecord->form_code,
                'title' => $schoolFormRecord->title,
                'status' => $schoolFormRecord->status->value,
                'status_label' => $schoolFormRecord->status->label(),
                'academic_year' => $schoolFormRecord->academic_year ?? '',
                'semester' => $schoolFormRecord->semester ?? '',
                'record_date' => $schoolFormRecord->record_date ?? '',
                'subject_name' => $schoolFormRecord->subject_name ?? '',
                'is_confidential' => (bool) $schoolFormRecord->is_confidential,
                'header_meta' => $schoolFormRecord->header_meta ?? [],
                'payload' => $schoolFormRecord->payload ?? [],
                'review_notes' => $schoolFormRecord->review_notes ?? '',
            ],
        ]);
    }

    public function store(SaveSchoolFormRecordRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $formKey = SchoolFormKey::from($validated['form_key']);
        $requestedStatus = SchoolFormStatus::tryFrom((string) ($validated['status'] ?? '')) ?? SchoolFormStatus::DRAFT;
        $status = $requestedStatus === SchoolFormStatus::ISSUED
            ? SchoolFormStatus::PENDING_APPROVAL
            : $requestedStatus;

        $isSubmitting = $status === SchoolFormStatus::PENDING_APPROVAL;

        $record = SchoolFormRecord::create([
            'school_id' => $user->school_id,
            'created_by' => $user->id,
            'department' => $formKey->department(),
            'section' => $formKey->section(),
            'form_key' => $formKey,
            'form_code' => $formKey->code(),
            'title' => ($validated['title'] ?? null) ?: $formKey->label(),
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
                ? 'تم رفع السجل الإداري للاعتماد من مدير المدرسة بنجاح.'
                : 'تم حفظ المسودة بنجاح.',
            'record' => [
                'id' => $record->id,
                'form_code' => $record->form_code,
                'status' => $record->status->value,
                'status_label' => $record->status->label(),
            ],
        ], 201);
    }

    public function update(SaveSchoolFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $user = $request->user();

        if ($schoolFormRecord->school_id !== $user->school_id) {
            abort(403, 'غير مصرح لك بتعديل هذا السجل.');
        }

        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'لا يمكن تعديل نموذج تم اعتماده نهائياً من مدير المدرسة.',
            ], 422);
        }

        $validated = $request->validated();
        $requestedStatus = SchoolFormStatus::tryFrom((string) ($validated['status'] ?? '')) ?? $schoolFormRecord->status;
        $status = $requestedStatus === SchoolFormStatus::ISSUED
            ? SchoolFormStatus::PENDING_APPROVAL
            : $requestedStatus;

        $isSubmitting = $status === SchoolFormStatus::PENDING_APPROVAL;

        $schoolFormRecord->update([
            'title' => ($validated['title'] ?? null) ?: $schoolFormRecord->title,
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
        ]);

        if ($isSubmitting) {
            app(SchoolNotificationService::class)->notifyPrincipalsOfFormSubmission($schoolFormRecord, $user);
        }

        return response()->json([
            'message' => $isSubmitting
                ? 'تم رفع السجل الإداري للاعتماد من مدير المدرسة بنجاح.'
                : 'تم تحديث المسودة بنجاح.',
            'record' => [
                'id' => $schoolFormRecord->id,
                'status' => $schoolFormRecord->status->value,
                'status_label' => $schoolFormRecord->status->label(),
                'review_notes' => $schoolFormRecord->review_notes ?? '',
            ],
        ]);
    }

    public function destroy(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        if ($schoolFormRecord->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا السجل.');
        }

        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'لا يمكن حذف نموذج معتمد نهائياً من مدير المدرسة.',
            ], 422);
        }

        $schoolFormRecord->delete();

        return response()->json([
            'message' => 'تم حذف السجل بنجاح.',
        ]);
    }
}
