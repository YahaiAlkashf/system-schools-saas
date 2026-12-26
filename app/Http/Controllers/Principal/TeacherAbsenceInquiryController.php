<?php

namespace App\Http\Controllers\Principal;

use App\Enums\TeacherInquiryDecision;
use App\Enums\TeacherInquiryStatus;
use App\Http\Controllers\Controller;
use App\Http\Controllers\VicePrincipal\TeacherAbsenceInquiryController as VpInquiryController;
use App\Http\Requests\Principal\ReviewTeacherAbsenceInquiryRequest;
use App\Http\Requests\VicePrincipal\StoreTeacherAbsenceInquiryRequest;
use App\Models\TeacherAbsenceInquiry;
use App\Services\GowaWhatsAppService;
use App\Services\SchoolNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TeacherAbsenceInquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;

        $baseQuery = TeacherAbsenceInquiry::query()
            ->where('school_id', $schoolId)
            ->whereIn('status', [
                TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL->value,
                TeacherInquiryStatus::APPROVED_BY_PRINCIPAL->value,
                TeacherInquiryStatus::RETURNED_TO_VP->value,
            ]);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'forwarded_to_principal' => (clone $baseQuery)->where('status', TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL->value)->count(),
            'approved_by_principal' => (clone $baseQuery)->where('status', TeacherInquiryStatus::APPROVED_BY_PRINCIPAL->value)->count(),
            'returned_to_vp' => (clone $baseQuery)->where('status', TeacherInquiryStatus::RETURNED_TO_VP->value)->count(),
        ];

        $query = (clone $baseQuery)->with([
            'teacher:id,name,phone',
            'creator:id,name,role,signature_data',
            'principal:id,name,signature_data',
        ]);

        if ($status = TeacherInquiryStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        $inquiries = $query
            ->orderByRaw("CASE WHEN status = 'forwarded_to_principal' THEN 0 WHEN status = 'returned_to_vp' THEN 1 ELSE 2 END")
            ->latest('vp_forwarded_at')
            ->get()
            ->map(fn (TeacherAbsenceInquiry $inq) => [
                'id' => $inq->id,
                'inquiry_number' => $inq->inquiry_number,
                'teacher_name' => $inq->teacher?->name ?? 'معلم',
                'teacher_phone' => $inq->teacher_phone ?? $inq->teacher?->phone ?? '',
                'creator_name' => $inq->creator?->name ?? ($inq->creator?->isPrincipal() ? 'مدير المدرسة' : 'وكيل المدرسة'),
                'creator_role_label' => $inq->creator?->isPrincipal() ? 'مدير المدرسة' : 'وكيل المدرسة',
                'sent_by_principal' => (bool) $inq->creator?->isPrincipal(),
                'principal_name' => $inq->principal?->name ?? '',
                'inquiry_type' => $inq->inquiry_type->value,
                'inquiry_type_label' => $inq->inquiry_type->label(),
                'incident_date' => $inq->incident_date?->format('Y-m-d') ?? '',
                'period_number' => $inq->period_number,
                'subject_name' => $inq->subject_name ?? '',
                'vp_initial_notes' => $inq->vp_initial_notes ?? '',
                'status' => $inq->status->value,
                'status_label' => $inq->status->label(),
                'teacher_excuse' => $inq->teacher_excuse ?? '',
                'attachment_url' => $inq->attachment_path
                    ? route('principal.absence-inquiries.attachment', ['inquiry' => $inq->id])
                    : null,
                'teacher_signature' => $inq->teacher_signature,
                'teacher_submitted_at' => $inq->teacher_submitted_at?->format('Y-m-d H:i'),
                'vp_decision' => $inq->vp_decision?->value,
                'vp_decision_label' => $inq->vp_decision?->label() ?? '',
                'vp_review_notes' => $inq->vp_review_notes ?? '',
                'vp_signature' => $inq->vp_signature ?: $inq->creator?->signature_data,
                'vp_forwarded_at' => $inq->vp_forwarded_at?->format('Y-m-d H:i'),
                'principal_decision' => $inq->principal_decision?->value,
                'principal_decision_label' => $inq->principal_decision?->label() ?? '',
                'principal_notes' => $inq->principal_notes ?? '',
                'principal_signature' => $inq->principal_signature ?: $inq->principal?->signature_data,
                'principal_decided_at' => $inq->principal_decided_at?->format('Y-m-d H:i'),
            ]);

        return response()->json([
            'inquiries' => $inquiries,
            'counts' => $counts,
        ]);
    }

    public function attachment(Request $request, TeacherAbsenceInquiry $inquiry): StreamedResponse
    {
        abort_unless((int) $inquiry->school_id === (int) $request->user()->school_id, 403);

        if (! $inquiry->attachment_path) {
            abort(404);
        }

        if (Storage::disk('local')->exists($inquiry->attachment_path)) {
            return Storage::disk('local')->response($inquiry->attachment_path);
        }

        if (Storage::disk('public')->exists($inquiry->attachment_path)) {
            return Storage::disk('public')->response($inquiry->attachment_path);
        }

        abort(404);
    }

    public function dailyMonitor(Request $request, VpInquiryController $vpController): JsonResponse
    {
        return $vpController->dailyMonitor($request);
    }

    public function store(
        StoreTeacherAbsenceInquiryRequest $request,
        GowaWhatsAppService $whatsApp,
        VpInquiryController $vpController
    ): JsonResponse {
        return $vpController->store($request, $whatsApp);
    }

    public function review(ReviewTeacherAbsenceInquiryRequest $request, TeacherAbsenceInquiry $inquiry): JsonResponse
    {
        if ($inquiry->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بمراجعة هذا الاستفسار.');
        }

        if ($inquiry->status !== TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL) {
            return response()->json([
                'message' => 'هذا الاستفسار ليس بانتظار اعتماد المدير حالياً.',
            ], 422);
        }

        $validated = $request->validated();
        $action = $validated['action'];

        if ($action === 'approve') {
            $decision = ! empty($validated['principal_decision'])
                ? TeacherInquiryDecision::from($validated['principal_decision'])
                : ($inquiry->vp_decision ?? TeacherInquiryDecision::ACCEPTED);

            $inquiry->update([
                'principal_id' => $request->user()->id,
                'principal_decision' => $decision,
                'principal_notes' => $validated['principal_notes'] ?? null,
                'principal_signature' => $request->user()->signature_data,
                'principal_decided_at' => now(),
                'status' => TeacherInquiryStatus::APPROVED_BY_PRINCIPAL,
            ]);

            app(SchoolNotificationService::class)->notifyVpOfAbsenceInquiryDecision(
                $inquiry,
                $request->user(),
                true,
                $validated['principal_notes'] ?? null
            );

            return response()->json([
                'message' => 'تم اعتماد استفسار الغياب نهائياً وتوثيقه بختم وتوقيع مدير المدرسة.',
            ]);
        }

        $returnNotes = trim((string) ($validated['principal_notes'] ?? '')) ?: 'يرجى استكمال المراجعة وإعادة الرفع.';

        $inquiry->update([
            'principal_id' => $request->user()->id,
            'principal_notes' => $returnNotes,
            'principal_decided_at' => now(),
            'status' => TeacherInquiryStatus::RETURNED_TO_VP,
        ]);

        app(SchoolNotificationService::class)->notifyVpOfAbsenceInquiryDecision(
            $inquiry,
            $request->user(),
            false,
            $returnNotes
        );

        return response()->json([
            'message' => 'تم إرجاع الاستفسار إلى وكيل المدرسة للمراجعة.',
        ]);
    }
}
