<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\TeacherInquiryDecision;
use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use App\Enums\UserRole;
use App\Enums\WhatsAppMessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\VicePrincipal\ForwardTeacherAbsenceInquiryRequest;
use App\Http\Requests\VicePrincipal\StoreTeacherAbsenceInquiryRequest;
use App\Models\TeacherAbsenceInquiry;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Services\GowaWhatsAppService;
use App\Services\SchoolNotificationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Illuminate\Support\Str;

class TeacherAbsenceInquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;

        $baseQuery = TeacherAbsenceInquiry::query()
            ->where('school_id', $schoolId);

        $counts = [
            'all' => (clone $baseQuery)->count(),
            'pending_teacher' => (clone $baseQuery)->where('status', TeacherInquiryStatus::PENDING_TEACHER->value)->count(),
            'submitted_by_teacher' => (clone $baseQuery)->where('status', TeacherInquiryStatus::SUBMITTED_BY_TEACHER->value)->count(),
            'forwarded_to_principal' => (clone $baseQuery)->where('status', TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL->value)->count(),
            'approved_by_principal' => (clone $baseQuery)->where('status', TeacherInquiryStatus::APPROVED_BY_PRINCIPAL->value)->count(),
            'returned_to_vp' => (clone $baseQuery)->where('status', TeacherInquiryStatus::RETURNED_TO_VP->value)->count(),
        ];

        $query = (clone $baseQuery)->with([
            'teacher:id,name,email,phone',
            'creator:id,name,role',
            'principal:id,name',
        ]);

        if ($status = TeacherInquiryStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('inquiry_number', 'like', "%{$search}%")
                    ->orWhere('subject_name', 'like', "%{$search}%")
                    ->orWhereHas('teacher', fn ($tq) => $tq->where('name', 'like', "%{$search}%"));
            });
        }

        $inquiries = $query
            ->orderByRaw("CASE WHEN status = 'submitted_by_teacher' THEN 0 WHEN status = 'returned_to_vp' THEN 1 WHEN status = 'pending_teacher' THEN 2 WHEN status = 'forwarded_to_principal' THEN 3 ELSE 4 END")
            ->latest('created_at')
            ->get()
            ->map(fn (TeacherAbsenceInquiry $inq) => $this->serializeInquiry($inq));

        return response()->json([
            'inquiries' => $inquiries,
            'counts' => $counts,
        ]);
    }

    public function dailyMonitor(Request $request): JsonResponse
    {
        $schoolId = (int) $request->user()->school_id;
        $dateStr = (string) $request->input('date', now()->toDateString());
        try {
            $carbonDate = Carbon::parse($dateStr);
        } catch (\Throwable) {
            $carbonDate = now();
        }
        $normalizedDate = $carbonDate->toDateString();

        // Carbon dayOfWeek: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
        // TimetableEntry day_of_week: 1=Sun, 2=Mon, 3=Tue, 4=Wed, 5=Thu
        $dayMap = [
            0 => ['num' => 1, 'label' => 'الأحد'],
            1 => ['num' => 2, 'label' => 'الإثنين'],
            2 => ['num' => 3, 'label' => 'الثلاثاء'],
            3 => ['num' => 4, 'label' => 'الأربعاء'],
            4 => ['num' => 5, 'label' => 'الخميس'],
            5 => ['num' => null, 'label' => 'الجمعة'],
            6 => ['num' => null, 'label' => 'السبت'],
        ];
        $dayInfo = $dayMap[$carbonDate->dayOfWeek];
        $dayOfWeek = $dayInfo['num'];
        $isWeekend = $dayOfWeek === null;

        $teachers = User::query()
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->with('teacher:id,user_id,subject,specialty')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone']);

        $entriesByTeacher = collect();
        $totalPeriodsToday = 0;

        if (! $isWeekend) {
            $entries = TimetableEntry::query()
                ->where('school_id', $schoolId)
                ->where('day_of_week', $dayOfWeek)
                ->with('classroom:id,name')
                ->orderBy('period_number')
                ->get();

            $totalPeriodsToday = $entries->count();
            $entriesByTeacher = $entries->groupBy('teacher_user_id');
        }

        $todayInquiries = TeacherAbsenceInquiry::query()
            ->where('school_id', $schoolId)
            ->whereDate('incident_date', $normalizedDate)
            ->with(['teacher:id,name,email,phone', 'creator:id,name,role', 'principal:id,name'])
            ->latest('created_at')
            ->get();

        $inquiriesByTeacher = $todayInquiries->groupBy('teacher_id');

        $rows = $teachers->map(function (User $teacher) use ($entriesByTeacher, $inquiriesByTeacher) {
            $periods = ($entriesByTeacher->get($teacher->id) ?? collect())->map(fn (TimetableEntry $e) => [
                'id' => $e->id,
                'period_number' => $e->period_number,
                'subject' => $e->subject ?? '',
                'classroom_name' => $e->classroom?->name ?? '',
                'room' => $e->room ?? '',
            ])->values();

            $inquiries = ($inquiriesByTeacher->get($teacher->id) ?? collect())
                ->map(fn (TeacherAbsenceInquiry $inq) => $this->serializeInquiry($inq))
                ->values();

            return [
                'id' => $teacher->id,
                'name' => $teacher->name,
                'phone' => $teacher->phone ?? '',
                'email' => $teacher->email ?? '',
                'subject' => $teacher->teacher?->subject ?: ($teacher->teacher?->specialty ?: ''),
                'periods' => $periods,
                'periods_count' => $periods->count(),
                'inquiries' => $inquiries,
                'latest_inquiry' => $inquiries->first(),
            ];
        })
            ->sortByDesc(fn ($r) => ($r['latest_inquiry'] ? 1000 : 0) + $r['periods_count'])
            ->values();

        return response()->json([
            'date' => $normalizedDate,
            'day_label' => $dayInfo['label'],
            'is_weekend' => $isWeekend,
            'stats' => [
                'total_teachers' => $teachers->count(),
                'teachers_with_periods' => $rows->where('periods_count', '>', 0)->count(),
                'total_periods_today' => $totalPeriodsToday,
                'inquiries_sent' => $todayInquiries->count(),
                'links_opened' => $todayInquiries->whereNotNull('opened_at')->count(),
                'excuses_received' => $todayInquiries->whereIn('status', [
                    TeacherInquiryStatus::SUBMITTED_BY_TEACHER,
                    TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL,
                    TeacherInquiryStatus::APPROVED_BY_PRINCIPAL,
                    TeacherInquiryStatus::RETURNED_TO_VP,
                ])->count(),
                'pending_vp_review' => $todayInquiries->whereIn('status', [
                    TeacherInquiryStatus::SUBMITTED_BY_TEACHER,
                    TeacherInquiryStatus::RETURNED_TO_VP,
                ])->count(),
            ],
            'rows' => $rows,
        ]);
    }

    public function store(StoreTeacherAbsenceInquiryRequest $request, GowaWhatsAppService $whatsApp): JsonResponse
    {
        $user = $request->user();
        $school = $user->school;
        $validated = $request->validated();

        $teacher = User::query()
            ->where('id', $validated['teacher_id'])
            ->where('school_id', $user->school_id)
            ->where('role', UserRole::TEACHER->value)
            ->first();

        if (! $teacher) {
            return response()->json([
                'message' => 'المعلم المحدد غير موجود ضمن منسوبي هذه المدرسة.',
            ], 422);
        }

        $rawPhone = trim((string) ($validated['teacher_phone'] ?? $teacher->phone ?? ''));
        $token = Str::random(48);
        $inquiryNumber = 'INQ-'.now()->format('Ymd').'-'.strtoupper(Str::random(4));
        $type = TeacherInquiryType::from($validated['inquiry_type']);

        $inquiry = TeacherAbsenceInquiry::create([
            'school_id' => $user->school_id,
            'teacher_id' => $teacher->id,
            'created_by' => $user->id,
            'inquiry_number' => $inquiryNumber,
            'token' => $token,
            'inquiry_type' => $type,
            'incident_date' => $validated['incident_date'],
            'period_number' => $validated['period_number'] ?? null,
            'subject_name' => $validated['subject_name'] ?? null,
            'vp_initial_notes' => $validated['vp_initial_notes'] ?? null,
            'teacher_phone' => $rawPhone !== '' ? $rawPhone : null,
            'status' => TeacherInquiryStatus::PENDING_TEACHER,
        ]);

        $publicUrl = url("/absence-inquiry/{$token}");
        $periodPart = $inquiry->period_number ? "\nالحصة: {$inquiry->period_number}" : '';
        $senderTitle = $user->isPrincipal() ? 'مدير المدرسة' : 'وكيل المدرسة';
        $messageBody = "السلام عليكم أ. {$teacher->name}\n"
            ."إدارة {$school?->name} ({$senderTitle}: {$user->name})\n"
            ."نأمل توضيح سبب ({$type->label()}) بتاريخ {$inquiry->incident_date->format('Y-m-d')}{$periodPart}.\n"
            ."يرجى كتابة العذر والتوقيع عبر الرابط التالي:\n{$publicUrl}";

        $shouldSend = $request->boolean('send_whatsapp', true);
        if ($shouldSend && $rawPhone !== '' && $school) {
            $waMsg = $whatsApp->sendText(
                $school,
                $rawPhone,
                $messageBody,
                WhatsAppMessageType::ABSENCE_LATE,
                $teacher->name,
                $user->id
            );
            $inquiry->update([
                'whatsapp_delivery_status' => $waMsg->status->value,
                'whatsapp_sent_at' => now(),
            ]);
        }

        $inquiry->load(['teacher:id,name,email,phone', 'creator:id,name,role', 'principal:id,name']);

        return response()->json([
            'message' => 'تم إنشاء استفسار الغياب وإعداد رابط الرد للمعلم بنجاح.',
            'inquiry' => $this->serializeInquiry($inquiry),
            'public_url' => $publicUrl,
            'wa_me_url' => $this->buildWaMeUrl($whatsApp, $rawPhone, $messageBody),
        ], 201);
    }

    public function forward(ForwardTeacherAbsenceInquiryRequest $request, TeacherAbsenceInquiry $inquiry): JsonResponse
    {
        if ($inquiry->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا الاستفسار.');
        }

        if (! in_array($inquiry->status, [TeacherInquiryStatus::SUBMITTED_BY_TEACHER, TeacherInquiryStatus::RETURNED_TO_VP], true)) {
            return response()->json([
                'message' => 'لا يمكن تحويل الاستفسار للمدير قبل استلام رد المعلم.',
            ], 422);
        }

        $validated = $request->validated();
        $decision = TeacherInquiryDecision::from($validated['vp_decision']);

        $inquiry->update([
            'vp_decision' => $decision,
            'vp_review_notes' => $validated['vp_review_notes'] ?? null,
            'vp_signature' => $request->user()->signature_data,
            'vp_forwarded_at' => now(),
            'status' => TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL,
        ]);

        app(SchoolNotificationService::class)->notifyPrincipalsOfAbsenceInquiry($inquiry, $request->user());

        $inquiry->load(['teacher:id,name,email,phone', 'creator:id,name,role', 'principal:id,name']);

        return response()->json([
            'message' => 'تم اعتماد توصية الوكيل وتحويل الاستفسار لمدير المدرسة بنجاح.',
            'inquiry' => $this->serializeInquiry($inquiry),
        ]);
    }

    public function destroy(Request $request, TeacherAbsenceInquiry $inquiry): JsonResponse
    {
        if ($inquiry->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذا الاستفسار.');
        }

        if ($inquiry->status === TeacherInquiryStatus::APPROVED_BY_PRINCIPAL) {
            return response()->json([
                'message' => 'لا يمكن حذف استفسار معتمد نهائياً من مدير المدرسة.',
            ], 422);
        }

        $inquiry->delete();

        return response()->json([
            'message' => 'تم حذف استفسار الغياب بنجاح.',
        ]);
    }

    private function buildWaMeUrl(GowaWhatsAppService $whatsApp, string $rawPhone, string $messageBody): string
    {
        $normalized = $whatsApp->normalizeSaudiPhone($rawPhone);
        $encoded = urlencode($messageBody);

        return $normalized !== ''
            ? "https://wa.me/{$normalized}?text={$encoded}"
            : "https://wa.me/?text={$encoded}";
    }

    private function serializeInquiry(TeacherAbsenceInquiry $inq): array
    {
        $publicUrl = url("/absence-inquiry/{$inq->token}");
        $whatsApp = app(GowaWhatsAppService::class);
        $periodPart = $inq->period_number ? "\nالحصة: {$inq->period_number}" : '';
        $msg = "السلام عليكم أ. {$inq->teacher?->name}\n"
            ."نأمل توضيح سبب ({$inq->inquiry_type->label()}) بتاريخ {$inq->incident_date?->format('Y-m-d')}{$periodPart}.\n"
            ."رابط كتابة العذر:\n{$publicUrl}";

        $isSentByPrincipal = (bool) $inq->creator?->isPrincipal();
        $creatorRoleLabel = $isSentByPrincipal ? 'مدير المدرسة' : 'وكيل المدرسة';

        return [
            'id' => $inq->id,
            'inquiry_number' => $inq->inquiry_number,
            'token' => $inq->token,
            'public_url' => $publicUrl,
            'wa_me_url' => $this->buildWaMeUrl($whatsApp, (string) ($inq->teacher_phone ?? $inq->teacher?->phone ?? ''), $msg),
            'teacher_id' => $inq->teacher_id,
            'teacher_name' => $inq->teacher?->name ?? 'معلم',
            'teacher_phone' => $inq->teacher_phone ?? $inq->teacher?->phone ?? '',
            'creator_name' => $inq->creator?->name ?? $creatorRoleLabel,
            'creator_role' => $isSentByPrincipal ? 'principal' : 'vice_principal',
            'creator_role_label' => $creatorRoleLabel,
            'sent_by_principal' => $isSentByPrincipal,
            'principal_name' => $inq->principal?->name ?? '',
            'inquiry_type' => $inq->inquiry_type->value,
            'inquiry_type_label' => $inq->inquiry_type->label(),
            'incident_date' => $inq->incident_date?->format('Y-m-d') ?? '',
            'period_number' => $inq->period_number,
            'subject_name' => $inq->subject_name ?? '',
            'vp_initial_notes' => $inq->vp_initial_notes ?? '',
            'status' => $inq->status->value,
            'status_label' => $inq->status->label(),
            'whatsapp_delivery_status' => $inq->whatsapp_delivery_status,
            'whatsapp_sent_at' => $inq->whatsapp_sent_at?->format('Y-m-d H:i'),
            'opened_at' => $inq->opened_at?->format('Y-m-d H:i'),
            'opened_count' => (int) ($inq->opened_count ?? 0),
            'teacher_excuse' => $inq->teacher_excuse ?? '',
            'attachment_url' => $inq->attachment_path
                ? route('vice-principal.absence-inquiries.attachment', ['inquiry' => $inq->id])
                : null,
            'teacher_signature' => $inq->teacher_signature,
            'teacher_submitted_at' => $inq->teacher_submitted_at?->format('Y-m-d H:i'),
            'vp_decision' => $inq->vp_decision?->value,
            'vp_decision_label' => $inq->vp_decision?->label() ?? '',
            'vp_review_notes' => $inq->vp_review_notes ?? '',
            'vp_signature' => $inq->vp_signature,
            'vp_forwarded_at' => $inq->vp_forwarded_at?->format('Y-m-d H:i'),
            'principal_decision' => $inq->principal_decision?->value,
            'principal_decision_label' => $inq->principal_decision?->label() ?? '',
            'principal_notes' => $inq->principal_notes ?? '',
            'principal_signature' => $inq->principal_signature,
            'principal_decided_at' => $inq->principal_decided_at?->format('Y-m-d H:i'),
            'created_at' => $inq->created_at?->format('Y-m-d H:i'),
        ];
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
}
