<?php

namespace App\Http\Controllers\Public;

use App\Enums\TeacherInquiryStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\SubmitTeacherAbsenceExcuseRequest;
use App\Models\TeacherAbsenceInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TeacherAbsenceInquiryPublicController extends Controller
{
    public function show(string $token): Response
    {
        $inquiry = TeacherAbsenceInquiry::with(['school:id,name,city,stage', 'teacher:id,name', 'creator:id,name'])
            ->where('token', $token)
            ->firstOrFail();

        return Inertia::render('Public/TeacherAbsenceInquiry', [
            'inquiry' => [
                'inquiry_number' => $inquiry->inquiry_number,
                'token' => $inquiry->token,
                'school_name' => $inquiry->school?->name ?? 'إدارة المدرسة',
                'school_meta' => trim(implode(' - ', array_filter([$inquiry->school?->stage, $inquiry->school?->city]))),
                'teacher_name' => $inquiry->teacher?->name ?? '',
                'creator_name' => $inquiry->creator?->name ?? 'وكيل المدرسة',
                'inquiry_type' => $inquiry->inquiry_type->value,
                'inquiry_type_label' => $inquiry->inquiry_type->label(),
                'incident_date' => $inquiry->incident_date?->format('Y-m-d') ?? '',
                'period_number' => $inquiry->period_number,
                'subject_name' => $inquiry->subject_name ?? '',
                'vp_initial_notes' => $inquiry->vp_initial_notes ?? '',
                'status' => $inquiry->status->value,
                'status_label' => $inquiry->status->label(),
                'teacher_excuse' => $inquiry->teacher_excuse ?? '',
                'attachment_url' => $inquiry->attachment_path ? Storage::disk('public')->url($inquiry->attachment_path) : null,
                'teacher_submitted_at' => $inquiry->teacher_submitted_at?->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function submit(SubmitTeacherAbsenceExcuseRequest $request, string $token): JsonResponse
    {
        $inquiry = TeacherAbsenceInquiry::where('token', $token)->firstOrFail();

        if ($inquiry->status !== TeacherInquiryStatus::PENDING_TEACHER) {
            return response()->json([
                'message' => 'تم إرسال الرد مسبقاً على هذا الاستفسار ولا يمكن تعديله.',
            ], 422);
        }

        $validated = $request->validated();
        $attachmentPath = null;

        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')->store(
                "absence-inquiries/{$inquiry->school_id}",
                'public'
            );
        }

        $inquiry->update([
            'teacher_excuse' => $validated['teacher_excuse'],
            'teacher_signature' => $validated['teacher_signature'],
            'attachment_path' => $attachmentPath,
            'teacher_submitted_at' => now(),
            'teacher_submitted_ip' => $request->ip(),
            'status' => TeacherInquiryStatus::SUBMITTED_BY_TEACHER,
        ]);

        return response()->json([
            'message' => 'تم إرسال عذرك وتوقيعك بنجاح إلى وكيل المدرسة للمراجعة والاعتماد.',
            'submitted_at' => $inquiry->fresh()->teacher_submitted_at?->format('Y-m-d H:i'),
        ]);
    }
}
