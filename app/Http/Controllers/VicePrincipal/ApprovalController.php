<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\SchoolFormStatus;
use App\Http\Controllers\Controller;
use App\Models\SchoolFormRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('VicePrincipal/Approvals');
    }

    public function list(Request $request): JsonResponse
    {
        $user = $request->user();

        $baseQuery = SchoolFormRecord::query()
            ->where('school_id', $user->school_id)
            ->where(function ($q) use ($user) {
                $q->where('created_by', $user->id)
                    ->orWhere('submitted_by', $user->id);
            });

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'pending_approval' => (clone $baseQuery)->where('status', SchoolFormStatus::PENDING_APPROVAL->value)->count(),
            'returned' => (clone $baseQuery)->where('status', SchoolFormStatus::RETURNED->value)->count(),
            'issued' => (clone $baseQuery)->where('status', SchoolFormStatus::ISSUED->value)->count(),
            'draft' => (clone $baseQuery)->where('status', SchoolFormStatus::DRAFT->value)->count(),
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
                    ->orWhere('subject_name', 'like', "%{$search}%");
            });
        }

        $records = $query
            ->orderByRaw("CASE WHEN status = 'returned' THEN 0 WHEN status = 'pending_approval' THEN 1 WHEN status = 'draft' THEN 2 ELSE 3 END")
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
                'approver_name' => $record->approver?->name ?? '',
                'review_notes' => $record->review_notes ?? '',
                'record_date' => $record->record_date ?? '',
                'submitted_at' => $record->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $record->approved_at?->format('Y-m-d H:i'),
                'updated_at' => $record->updated_at?->format('Y-m-d'),
            ]);

        return response()->json([
            'records' => $records,
            'counts' => $counts,
        ]);
    }

    public function show(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $user = $request->user();

        if ($schoolFormRecord->school_id !== $user->school_id) {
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
                'submitter_name' => $schoolFormRecord->submitter?->name ?? $user->name,
                'submitter_signature' => $schoolFormRecord->submitter_signature ?: $schoolFormRecord->submitter?->signature_data,
                'approver_name' => $schoolFormRecord->approver?->name ?? '',
                'approver_signature' => $schoolFormRecord->approver_signature ?: $schoolFormRecord->approver?->signature_data,
                'submitted_at' => $schoolFormRecord->submitted_at?->format('Y-m-d H:i'),
                'approved_at' => $schoolFormRecord->approved_at?->format('Y-m-d H:i'),
            ],
        ]);
    }
}
