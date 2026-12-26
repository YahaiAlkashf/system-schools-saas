<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SelfUpdateRequestStatus;
use App\Enums\SelfUpdateTargetType;
use App\Enums\UserRole;
use App\Enums\WhatsAppMessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\CreateFormSignLinkRequest;
use App\Http\Requests\Principal\CreateSelfUpdateLinkRequest;
use App\Http\Requests\Principal\SendWhatsAppMessageRequest;
use App\Models\ExternalFormSignature;
use App\Models\SchoolWhatsAppMessage;
use App\Models\SelfUpdateRequest;
use App\Models\Student;
use App\Models\User;
use App\Services\GowaWhatsAppService;
use App\Services\SelfUpdateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WhatsAppHubController extends Controller
{
    public function __construct(
        private readonly GowaWhatsAppService $gowa,
        private readonly SelfUpdateService $selfUpdates
    ) {}

    public function index(Request $request): Response
    {
        $school = $request->user()->school;

        $staffUsers = User::where('school_id', $school->id)
            ->whereIn('role', [
                UserRole::TEACHER->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'email', 'role']);

        $students = Student::where('school_id', $school->id)
            ->orderBy('name')
            ->limit(300)
            ->get(['id', 'name', 'parent_phone', 'grade', 'classroom']);

        $memberCounts = [
            'teacher' => [
                'total' => $staffUsers->where('role', UserRole::TEACHER)->count(),
                'with_phone' => $staffUsers->where('role', UserRole::TEACHER)->filter(fn ($u) => trim((string) $u->phone) !== '')->count(),
            ],
            'vice_principal' => [
                'total' => $staffUsers->where('role', UserRole::VICE_PRINCIPAL)->count(),
                'with_phone' => $staffUsers->where('role', UserRole::VICE_PRINCIPAL)->filter(fn ($u) => trim((string) $u->phone) !== '')->count(),
            ],
            'counselor' => [
                'total' => $staffUsers->where('role', UserRole::COUNSELOR)->count(),
                'with_phone' => $staffUsers->where('role', UserRole::COUNSELOR)->filter(fn ($u) => trim((string) $u->phone) !== '')->count(),
            ],
            'admin_staff' => [
                'total' => $staffUsers->where('role', UserRole::ADMIN_STAFF)->count(),
                'with_phone' => $staffUsers->where('role', UserRole::ADMIN_STAFF)->filter(fn ($u) => trim((string) $u->phone) !== '')->count(),
            ],
            'student' => [
                'total' => Student::where('school_id', $school->id)->count(),
                'with_phone' => Student::where('school_id', $school->id)->whereNotNull('parent_phone')->where('parent_phone', '!=', '')->count(),
            ],
        ];

        return Inertia::render('Principal/WhatsAppHub', [
            'schoolName' => $school->name ?? '',
            'gowaConfigured' => $this->gowa->isConfigured(),
            'teachers' => $staffUsers->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'phone' => $u->phone,
                'email' => $u->email,
                'role' => $u->role instanceof \BackedEnum ? $u->role->value : (string) $u->role,
            ])->values(),
            'students' => $students,
            'memberCounts' => $memberCounts,
            'messageTypes' => collect(WhatsAppMessageType::cases())->map(fn (WhatsAppMessageType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'targetTypes' => collect(SelfUpdateTargetType::cases())->map(fn (SelfUpdateTargetType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
                'plural_label' => $t->pluralLabel(),
            ])->values(),
        ]);
    }

    public function data(Request $request): JsonResponse
    {
        $school = $request->user()->school;
        if ($this->gowa->isConfigured()) {
            $this->gowa->refreshConnectionState($school);
        }
        $instance = $this->gowa->getOrCreateInstanceRecord($school)->fresh();

        $messages = SchoolWhatsAppMessage::where('school_id', $school->id)
            ->latest('id')
            ->limit(60)
            ->get()
            ->map(fn (SchoolWhatsAppMessage $m) => [
                'id' => $m->id,
                'recipient_name' => $m->recipient_name ?? '',
                'recipient_phone' => $m->recipient_phone,
                'message_type' => $m->message_type->value,
                'message_type_label' => $m->message_type->label(),
                'message_body' => $m->message_body,
                'status' => $m->status->value,
                'status_label' => $m->status->label(),
                'created_at' => $m->created_at?->format('Y-m-d H:i'),
            ]);

        $signLinks = ExternalFormSignature::where('school_id', $school->id)
            ->latest('id')
            ->limit(40)
            ->get()
            ->map(fn (ExternalFormSignature $s) => [
                'id' => $s->id,
                'token' => $s->token,
                'url' => url("/forms/sign/{$s->token}"),
                'title' => $s->title,
                'recipient_name' => $s->recipient_name,
                'recipient_phone' => $s->recipient_phone ?? '',
                'statement_text' => $s->statement_text ?? '',
                'has_signature' => ! empty($s->signature_data),
                'signed_at' => $s->signed_at?->format('Y-m-d H:i'),
            ]);

        $selfUpdates = SelfUpdateRequest::where('school_id', $school->id)
            ->latest('id')
            ->limit(150)
            ->get()
            ->map(function (SelfUpdateRequest $r) {
                $diff = $r->submitted_payload ? $this->selfUpdates->computeDiff($r) : [];
                $changedCount = collect($diff)->where('changed', true)->count();

                return [
                    'id' => $r->id,
                    'token' => $r->token,
                    'url' => url("/update/{$r->target_type->value}/{$r->token}"),
                    'target_type' => $r->target_type->value,
                    'target_type_label' => $r->target_type->label(),
                    'target_id' => $r->target_id,
                    'target_name' => $r->target_name,
                    'target_phone' => $r->target_phone ?? '',
                    'status' => $r->status->value,
                    'status_label' => $r->status->label(),
                    'is_expired' => $r->isExpired() && $r->status === SelfUpdateRequestStatus::PENDING,
                    'expires_at' => $r->expires_at?->format('Y-m-d'),
                    'submitted_payload' => $r->submitted_payload,
                    'diff' => $diff,
                    'changed_count' => $changedCount,
                    'submitted_at' => $r->submitted_at?->format('Y-m-d H:i'),
                ];
            });

        return response()->json([
            'instance' => [
                'instance_name' => $instance->instance_name,
                'status' => $instance->status->value,
                'status_label' => $instance->status->label(),
                'phone_number' => $instance->phone_number ?? '',
                'qr_code_base64' => $instance->qr_code_base64,
                'connected_at' => $instance->connected_at?->format('Y-m-d H:i'),
                'mode' => $this->gowa->isConfigured() ? 'live' : 'sandbox',
            ],
            'messages' => $messages,
            'sign_links' => $signLinks,
            'self_updates' => $selfUpdates,
        ]);
    }

    public function connect(Request $request): JsonResponse
    {
        $result = $this->gowa->connectAndFetchQr($request->user()->school);

        return response()->json($result);
    }

    public function status(Request $request): JsonResponse
    {
        $result = $this->gowa->refreshConnectionState($request->user()->school);

        return response()->json($result);
    }

    public function disconnect(Request $request): JsonResponse
    {
        $this->gowa->disconnect($request->user()->school);

        return response()->json(['message' => 'تم قطع اتصال واتساب المدرسة بنجاح.']);
    }

    public function sendMessage(SendWhatsAppMessageRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $msg = $this->gowa->sendText(
            $user->school,
            $v['recipient_phone'],
            trim($v['message_body']),
            WhatsAppMessageType::from($v['message_type']),
            $v['recipient_name'] ?? null,
            $user->id
        );

        return response()->json([
            'message' => 'تمت معالجة وإرسال رسالة الواتساب بنجاح.',
            'record' => [
                'id' => $msg->id,
                'status' => $msg->status->value,
                'recipient_phone' => $msg->recipient_phone,
            ],
        ], 201);
    }

    public function createSignLink(CreateFormSignLinkRequest $request): JsonResponse
    {
        $user = $request->user();
        $school = $user->school;
        $v = $request->validated();

        $token = Str::random(36);
        $sig = ExternalFormSignature::create([
            'school_id' => $school->id,
            'token' => $token,
            'form_record_id' => $v['form_record_id'] ?? null,
            'title' => trim($v['title']),
            'recipient_name' => trim($v['recipient_name']),
            'recipient_phone' => $v['recipient_phone'],
            'document_summary' => $v['document_summary'] ?? null,
            'expires_at' => now()->addDays(7),
            'created_by' => $user->id,
        ]);

        $url = url("/forms/sign/{$token}");

        if ($v['send_whatsapp'] ?? true) {
            $body = "السلام عليكم ورحمة الله وبركاته،\nتحية طيبة من {$school->name}.\nيرجى الاطلاع وكتابة الإفادة والتوقيع الإلكتروني على ({$sig->title}) عبر الرابط التالي:\n{$url}";
            $this->gowa->sendText(
                $school,
                $v['recipient_phone'],
                $body,
                WhatsAppMessageType::FORM_SIGN_LINK,
                $sig->recipient_name,
                $user->id
            );
        }

        return response()->json([
            'message' => 'تم توليد رابط الإفادة والتوقيع وإرساله عبر واتساب بنجاح.',
            'sign_link' => [
                'id' => $sig->id,
                'token' => $sig->token,
                'url' => $url,
            ],
        ], 201);
    }

    public function createSelfUpdateLink(CreateSelfUpdateLinkRequest $request): JsonResponse
    {
        $user = $request->user();
        $school = $user->school;
        $v = $request->validated();

        $type = SelfUpdateTargetType::from($v['target_type']);
        $req = $this->selfUpdates->createSingleLink(
            $school,
            $user->id,
            $type,
            ! empty($v['target_id']) ? (int) $v['target_id'] : null,
            trim($v['target_name']),
            trim($v['target_phone']),
            (int) ($request->input('expires_days', 7)),
            (bool) ($v['send_whatsapp'] ?? true)
        );

        return response()->json([
            'message' => 'تم إنشاء رابط التحديث الذاتي وإرساله بنجاح.',
            'request' => [
                'id' => $req->id,
                'token' => $req->token,
                'url' => url("/update/{$type->value}/{$req->token}"),
            ],
        ], 201);
    }

    public function sendBulkSelfUpdates(Request $request): JsonResponse
    {
        $user = $request->user();
        $school = $user->school;

        $v = $request->validate([
            'scope' => ['required', 'in:all,categories'],
            'target_types' => ['required_if:scope,categories', 'array'],
            'target_types.*' => ['required', Rule::enum(SelfUpdateTargetType::class)],
            'expires_days' => ['nullable', 'integer', 'min:1', 'max:60'],
            'send_whatsapp' => ['nullable', 'boolean'],
        ], [
            'target_types.required_if' => 'يرجى اختيار فئة واحدة على الأقل للإرسال.',
        ]);

        $types = $v['scope'] === 'all'
            ? SelfUpdateTargetType::cases()
            : array_map(fn (string $t) => SelfUpdateTargetType::from($t), $v['target_types']);

        $summary = $this->selfUpdates->sendBulkCampaign(
            $school,
            $user->id,
            $types,
            (int) ($v['expires_days'] ?? 7),
            (bool) ($v['send_whatsapp'] ?? true)
        );

        return response()->json([
            'message' => "تم إنشاء وإرسال {$summary['sent']} رابط تحديث ذاتي بنجاح"
                . ($summary['skipped_no_phone'] > 0 ? " (تم تخطي {$summary['skipped_no_phone']} بدون رقم جوال)." : '.'),
            'summary' => $summary,
        ], 201);
    }

    public function approveSelfUpdate(Request $request, SelfUpdateRequest $selfUpdate): JsonResponse
    {
        if ($selfUpdate->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك باعتماد هذا الطلب.');
        }

        $this->selfUpdates->approveRequest($selfUpdate, $request->user()->id);

        return response()->json(['message' => 'تم اعتماد الطلب ومزامنة جميع البيانات المحدّثة في المنصة بنجاح.']);
    }

    public function bulkReviewSelfUpdates(Request $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'action' => ['required', 'in:approve,reject'],
        ]);

        $records = SelfUpdateRequest::where('school_id', $user->school_id)
            ->whereIn('id', $v['ids'])
            ->where('status', SelfUpdateRequestStatus::SUBMITTED->value)
            ->get();

        $processed = 0;
        foreach ($records as $rec) {
            if ($v['action'] === 'approve') {
                if ($this->selfUpdates->approveRequest($rec, $user->id)) {
                    $processed++;
                }
            } else {
                $rec->update([
                    'status' => SelfUpdateRequestStatus::REJECTED,
                    'reviewed_at' => now(),
                    'reviewed_by' => $user->id,
                ]);
                $processed++;
            }
        }

        return response()->json([
            'message' => $v['action'] === 'approve'
                ? "تم اعتماد ومزامنة بيانات ({$processed}) طلب في المنصة بنجاح."
                : "تم رفض ({$processed}) طلب تحديث.",
            'processed' => $processed,
        ]);
    }

    public function rejectSelfUpdate(Request $request, SelfUpdateRequest $selfUpdate): JsonResponse
    {
        if ($selfUpdate->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك برفض هذا الطلب.');
        }

        $selfUpdate->update([
            'status' => SelfUpdateRequestStatus::REJECTED,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        return response()->json(['message' => 'تم رفض طلب التحديث.']);
    }
}
