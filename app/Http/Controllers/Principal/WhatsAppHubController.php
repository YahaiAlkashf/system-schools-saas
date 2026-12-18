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
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WhatsAppHubController extends Controller
{
    public function __construct(private readonly GowaWhatsAppService $gowa) {}

    public function index(Request $request): Response
    {
        $school = $request->user()->school;

        $teachers = User::where('school_id', $school->id)
            ->whereIn('role', [UserRole::TEACHER->value, UserRole::VICE_PRINCIPAL->value, UserRole::COUNSELOR->value, UserRole::ADMIN_STAFF->value])
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'email']);

        $students = Student::where('school_id', $school->id)
            ->orderBy('name')
            ->limit(200)
            ->get(['id', 'name', 'parent_phone', 'grade', 'classroom']);

        return Inertia::render('Principal/WhatsAppHub', [
            'schoolName' => $school->name ?? '',
            'gowaConfigured' => $this->gowa->isConfigured(),
            'teachers' => $teachers,
            'students' => $students,
            'messageTypes' => collect(WhatsAppMessageType::cases())->map(fn (WhatsAppMessageType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->values(),
            'targetTypes' => collect(SelfUpdateTargetType::cases())->map(fn (SelfUpdateTargetType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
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
            ->limit(40)
            ->get()
            ->map(fn (SelfUpdateRequest $r) => [
                'id' => $r->id,
                'token' => $r->token,
                'url' => url("/update/{$r->target_type->value}/{$r->token}"),
                'target_type' => $r->target_type->value,
                'target_type_label' => $r->target_type->label(),
                'target_name' => $r->target_name,
                'target_phone' => $r->target_phone ?? '',
                'status' => $r->status->value,
                'status_label' => $r->status->label(),
                'submitted_payload' => $r->submitted_payload,
                'submitted_at' => $r->submitted_at?->format('Y-m-d H:i'),
            ]);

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
        $token = Str::random(36);

        $req = SelfUpdateRequest::create([
            'school_id' => $school->id,
            'token' => $token,
            'target_type' => $type,
            'target_id' => $v['target_id'] ?? null,
            'target_name' => trim($v['target_name']),
            'target_phone' => $v['target_phone'],
            'status' => SelfUpdateRequestStatus::PENDING,
            'created_by' => $user->id,
        ]);

        $url = url("/update/{$type->value}/{$token}");

        if ($v['send_whatsapp'] ?? true) {
            $body = "السلام عليكم ورحمة الله وبركاته،\nمن {$school->name}: يرجى تحديث بيانات ({$req->target_name}) عبر بوابة التحديث الذاتي التالية:\n{$url}";
            $this->gowa->sendText(
                $school,
                $v['target_phone'],
                $body,
                WhatsAppMessageType::SELF_UPDATE_LINK,
                $req->target_name,
                $user->id
            );
        }

        return response()->json([
            'message' => 'تم إنشاء رابط التحديث الذاتي وإرساله بنجاح.',
            'request' => [
                'id' => $req->id,
                'token' => $req->token,
                'url' => $url,
            ],
        ], 201);
    }

    public function approveSelfUpdate(Request $request, SelfUpdateRequest $selfUpdate): JsonResponse
    {
        if ($selfUpdate->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك باعتماد هذا الطلب.');
        }

        $payload = $selfUpdate->submitted_payload ?? [];

        if ($selfUpdate->target_type === SelfUpdateTargetType::TEACHER && $selfUpdate->target_id) {
            $teacher = User::where('school_id', $selfUpdate->school_id)->find($selfUpdate->target_id);
            if ($teacher) {
                $teacher->update(array_filter([
                    'name' => $payload['name'] ?? null,
                    'phone' => $payload['phone'] ?? null,
                ]));
            }
        } elseif ($selfUpdate->target_type === SelfUpdateTargetType::STUDENT && $selfUpdate->target_id) {
            $student = Student::where('school_id', $selfUpdate->school_id)->find($selfUpdate->target_id);
            if ($student) {
                $student->update(array_filter([
                    'name' => $payload['name'] ?? null,
                    'parent_phone' => $payload['phone'] ?? null,
                ]));
            }
        }

        $selfUpdate->update([
            'status' => SelfUpdateRequestStatus::APPROVED,
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
        ]);

        return response()->json(['message' => 'تم اعتماد الطلب وتحديث البيانات الفعلية بنجاح.']);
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
