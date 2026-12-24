<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SchoolFormStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\ApproveFormRecordRequest;
use App\Http\Requests\Principal\ReturnFormRecordRequest;
use App\Models\SchoolFormRecord;
use App\Services\SchoolNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Principal/Approvals');
    }

    public function list(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $baseQuery = SchoolFormRecord::query()
            ->where('school_id', $schoolId)
            ->where(function ($q) {
                $q->whereNotNull('submitted_by')
                    ->orWhereIn('status', [
                        SchoolFormStatus::PENDING_APPROVAL->value,
                        SchoolFormStatus::RETURNED->value,
                    ]);
            });

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'pending_approval' => (clone $baseQuery)->where('status', SchoolFormStatus::PENDING_APPROVAL->value)->count(),
            'returned' => (clone $baseQuery)->where('status', SchoolFormStatus::RETURNED->value)->count(),
            'issued' => (clone $baseQuery)->where('status', SchoolFormStatus::ISSUED->value)->count(),
        ];

        $query = (clone $baseQuery)->with([
            'submitter:id,name',
            'approver:id,name',
        ]);

        if ($status = SchoolFormStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('form_code', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhereHas('submitter', fn ($sq) => $sq->where('name', 'like', "%{$search}%"));
            });
        }

        $records = $query
            ->orderByRaw("CASE WHEN status = 'pending_approval' THEN 0 WHEN status = 'returned' THEN 1 ELSE 2 END")
            ->latest('submitted_at')
            ->latest('updated_at')
            ->get()
            ->map(fn (SchoolFormRecord $record) => [
                'id' => $record->id,
                'form_key' => $record->form_key?->value,
                'form_code' => $record->form_code,
                'title' => $record->title,
                'subject_name' => $record->subject_name ?? '',
                'department_label' => $record->department->label(),
                'status' => $record->status->value,
                'status_label' => $record->status->label(),
                'is_confidential' => (bool) $record->is_confidential,
                'submitter_name' => $record->submitter?->name ?? 'وكيل المدرسة',
                'approver_name' => $record->approver?->name ?? '',
                'review_notes' => $record->review_notes ?? '',
                'record_date' => $record->record_date ?? '',
                'submitted_at' => $record->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $record->approved_at?->format('Y-m-d H:i'),
            ]);

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function show(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        if ($schoolFormRecord->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذه المعاملة.');
        }

        $schoolFormRecord->load(['submitter:id,name,signature_data', 'approver:id,name,signature_data']);

        return response()->json([
            'record' => [
                'id' => $schoolFormRecord->id,
                'form_key' => $schoolFormRecord->form_key?->value,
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
                'submitter_name' => $schoolFormRecord->submitter?->name ?? 'وكيل المدرسة',
                'submitter_signature' => $schoolFormRecord->submitter_signature ?: $schoolFormRecord->submitter?->signature_data,
                'approver_name' => $schoolFormRecord->approver?->name ?? '',
                'approver_signature' => $schoolFormRecord->approver_signature ?: $schoolFormRecord->approver?->signature_data,
                'submitted_at' => $schoolFormRecord->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $schoolFormRecord->approved_at?->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function approve(ApproveFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'هذه المعاملة معتمدة بالفعل.',
            ], 422);
        }

        $principal = $request->user();
        $validated = $request->validated();

        $schoolFormRecord->update([
            'status' => SchoolFormStatus::ISSUED,
            'approved_by' => $principal->id,
            'approved_at' => now(),
            'issued_at' => now(),
            'approver_signature' => $principal->signature_data,
            'review_notes' => $validated['review_notes'] ?? null,
        ]);

        app(SchoolNotificationService::class)->notifySubmitterOfFormDecision(
            $schoolFormRecord,
            $principal,
            true,
            $validated['review_notes'] ?? null
        );

        return response()->json([
            'message' => 'تم اعتماد المعاملة نهائياً وإضافة توقيع المدير والختم الرسمي بنجاح.',
            'record' => [
                'id' => $schoolFormRecord->id,
                'status' => $schoolFormRecord->status->value,
                'status_label' => $schoolFormRecord->status->label(),
                'approved_at' => $schoolFormRecord->approved_at?->format('Y-m-d H:i'),
                'approver_name' => $principal->name,
                'approver_signature' => $schoolFormRecord->approver_signature,
            ],
        ]);
    }

    public function returnForEdit(ReturnFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        if ($schoolFormRecord->status === SchoolFormStatus::ISSUED) {
            return response()->json([
                'message' => 'لا يمكن إعادة معاملة تم اعتمادها نهائياً.',
            ], 422);
        }

        $principal = $request->user();
        $validated = $request->validated();

        $schoolFormRecord->update([
            'status' => SchoolFormStatus::RETURNED,
            'approved_by' => $principal->id,
            'review_notes' => $validated['review_notes'],
        ]);

        app(SchoolNotificationService::class)->notifySubmitterOfFormDecision(
            $schoolFormRecord,
            $principal,
            false,
            $validated['review_notes'] ?? null
        );

        return response()->json([
            'message' => 'تمت إعادة المعاملة للوكيل للتعديل مع الملاحظة.',
            'record' => [
                'id' => $schoolFormRecord->id,
                'status' => $schoolFormRecord->status->value,
                'status_label' => $schoolFormRecord->status->label(),
                'review_notes' => $schoolFormRecord->review_notes,
            ],
        ]);
    }
}
