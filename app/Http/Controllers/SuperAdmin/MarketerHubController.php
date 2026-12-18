<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\MarketerLeadStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreMarketerLeadRequest;
use App\Http\Requests\SuperAdmin\StoreDirectorateMessageRequest;
use App\Models\EducationDirectorateMessage;
use App\Models\MarketerSchoolLead;
use App\Models\PlatformAffiliate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MarketerHubController extends Controller
{
    public const DIRECTORATES = [
        'إدارة تعليم الرياض',
        'إدارة تعليم جدة',
        'إدارة تعليم المنطقة الشرقية',
        'إدارة تعليم مكة المكرمة',
        'إدارة تعليم المدينة المنورة',
        'إدارة تعليم القصيم',
        'إدارة تعليم عسير',
        'إدارة تعليم تبوك',
        'إدارة تعليم حائل',
        'إدارة تعليم الحدود الشمالية',
        'إدارة تعليم جازان',
        'إدارة تعليم نجران',
        'إدارة تعليم الباحة',
        'إدارة تعليم الجوف',
        'إدارة تعليم الطائف',
        'إدارة تعليم الأحساء',
    ];

    public function index(): Response
    {
        return Inertia::render('SuperAdmin/MarketersHub', [
            'directorates' => self::DIRECTORATES,
        ]);
    }

    public function data(): JsonResponse
    {
        $affiliates = PlatformAffiliate::latest('id')->get()->map(function (PlatformAffiliate $a) {
            if (empty($a->portal_token)) {
                $a->update(['portal_token' => Str::random(24)]);
            }

            return [
                'id' => $a->id,
                'name' => $a->name,
                'phone' => $a->phone ?? '',
                'referral_code' => $a->referral_code,
                'temp_code' => $a->temp_code ?? '',
                'temp_code_expires_at' => $a->temp_code_expires_at?->format('Y-m-d H:i'),
                'commission_pct' => (float) $a->commission_pct,
                'total_earned' => (float) $a->total_earned,
                'portal_url' => url("/marketer/portal/{$a->portal_token}"),
                'portal_token' => $a->portal_token,
            ];
        });

        $leads = MarketerSchoolLead::with('affiliate:id,name')
            ->latest('id')
            ->get()
            ->map(fn (MarketerSchoolLead $l) => [
                'id' => $l->id,
                'affiliate_name' => $l->affiliate?->name ?? '—',
                'school_name' => $l->school_name,
                'directorate' => $l->directorate,
                'contact_name' => $l->contact_name,
                'contact_phone' => $l->contact_phone,
                'trial_days' => $l->trial_days,
                'status' => $l->status instanceof MarketerLeadStatus ? $l->status->value : (string) $l->status,
                'status_label' => $l->status instanceof MarketerLeadStatus ? $l->status->label() : (string) $l->status,
                'commission_amount' => (float) $l->commission_amount,
            ]);

        $messages = EducationDirectorateMessage::latest('id')
            ->get()
            ->map(fn (EducationDirectorateMessage $m) => [
                'id' => $m->id,
                'directorate_name' => $m->directorate_name,
                'reference_number' => $m->reference_number,
                'subject' => $m->subject,
                'message_body' => $m->message_body,
                'status' => $m->status,
                'sent_at' => $m->sent_at?->format('Y-m-d H:i'),
            ]);

        return response()->json([
            'affiliates' => $affiliates,
            'leads' => $leads,
            'messages' => $messages,
            'stats' => [
                'affiliates_count' => $affiliates->count(),
                'leads_count' => $leads->count(),
                'messages_count' => $messages->count(),
                'directorates_count' => count(self::DIRECTORATES),
            ],
        ]);
    }

    public function rotateCode(PlatformAffiliate $affiliate): JsonResponse
    {
        $code = 'MDR-' . strtoupper(Str::random(6));
        $expires = now()->addHours(24);

        $affiliate->update([
            'temp_code' => $code,
            'temp_code_expires_at' => $expires,
            'portal_token' => $affiliate->portal_token ?: Str::random(24),
        ]);

        return response()->json([
            'message' => 'تم إصدار كود مسوق متجدد صالح لمدة 24 ساعة.',
            'temp_code' => $code,
            'expires_at' => $expires->format('Y-m-d H:i'),
        ]);
    }

    public function storeCorrespondence(StoreDirectorateMessageRequest $request): JsonResponse
    {
        $v = $request->validated();

        $msg = EducationDirectorateMessage::create([
            'directorate_name' => $v['directorate_name'],
            'reference_number' => 'EDU-' . now()->format('Ymd') . '-' . rand(100, 999),
            'subject' => trim($v['subject']),
            'message_body' => trim($v['message_body']),
            'status' => 'sent',
            'sent_at' => now(),
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'تم تسجيل وإرسال الخطاب الرسمي لإدارة التعليم بنجاح.',
            'correspondence' => ['id' => $msg->id, 'reference_number' => $msg->reference_number],
        ], 201);
    }

    public function showPublicPortal(string $token): Response
    {
        $affiliate = PlatformAffiliate::where('portal_token', $token)->firstOrFail();
        $leads = MarketerSchoolLead::where('affiliate_id', $affiliate->id)
            ->latest('id')
            ->get()
            ->map(fn (MarketerSchoolLead $l) => [
                'id' => $l->id,
                'school_name' => $l->school_name,
                'directorate' => $l->directorate,
                'status' => $l->status instanceof MarketerLeadStatus ? $l->status->value : (string) $l->status,
                'status_label' => $l->status instanceof MarketerLeadStatus ? $l->status->label() : (string) $l->status,
                'trial_days' => $l->trial_days,
                'commission_amount' => (float) $l->commission_amount,
            ]);

        return Inertia::render('Public/MarketerPortal', [
            'directorates' => self::DIRECTORATES,
            'affiliate' => [
                'name' => $affiliate->name,
                'referral_code' => $affiliate->referral_code,
                'temp_code' => $affiliate->temp_code ?? $affiliate->referral_code,
                'temp_code_expires_at' => $affiliate->temp_code_expires_at?->format('Y-m-d H:i'),
                'commission_pct' => (float) $affiliate->commission_pct,
                'total_earned' => (float) $affiliate->total_earned,
                'portal_token' => $affiliate->portal_token,
            ],
            'leads' => $leads,
        ]);
    }

    public function storePublicLead(StoreMarketerLeadRequest $request, string $token): JsonResponse
    {
        $affiliate = PlatformAffiliate::where('portal_token', $token)->firstOrFail();

        $v = $request->validated();

        $lead = MarketerSchoolLead::create([
            'affiliate_id' => $affiliate->id,
            'school_name' => trim($v['school_name']),
            'directorate' => trim($v['directorate']),
            'contact_name' => trim($v['contact_name']),
            'contact_phone' => trim($v['contact_phone']),
            'trial_days' => 30,
            'status' => MarketerLeadStatus::TRIAL,
            'notes' => $v['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم تسجيل ترشيح المدرسة بنجاح للفترة التجريبية (30 يوماً).',
            'lead' => ['id' => $lead->id],
        ], 201);
    }
}
