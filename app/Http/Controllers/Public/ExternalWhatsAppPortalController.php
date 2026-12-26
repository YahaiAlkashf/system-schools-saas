<?php

namespace App\Http\Controllers\Public;

use App\Enums\SelfUpdateRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\SubmitFormSignRequest;
use App\Http\Requests\Public\SubmitSelfUpdateRequest;
use App\Models\ExternalFormSignature;
use App\Models\SelfUpdateRequest;
use App\Services\SelfUpdateService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class ExternalWhatsAppPortalController extends Controller
{
    public function showFormSign(string $token): Response
    {
        $sig = ExternalFormSignature::with('school:id,name,city')
            ->where('token', $token)
            ->firstOrFail();

        return Inertia::render('Public/FormSign', [
            'signatureRequest' => [
                'token' => $sig->token,
                'school_name' => $sig->school?->name ?? 'المدرسة',
                'title' => $sig->title,
                'recipient_name' => $sig->recipient_name,
                'document_summary' => $sig->document_summary ?? '',
                'already_signed' => $sig->signed_at !== null,
                'signed_at' => $sig->signed_at?->format('Y-m-d H:i'),
                'statement_text' => $sig->statement_text ?? '',
            ],
        ]);
    }

    public function submitFormSign(SubmitFormSignRequest $request, string $token): JsonResponse
    {
        $sig = ExternalFormSignature::where('token', $token)->firstOrFail();

        if ($sig->signed_at !== null) {
            return response()->json(['message' => 'تم التوقيع على هذا المستند مسبقاً.'], 422);
        }

        $v = $request->validated();
        $sig->update([
            'statement_text' => trim($v['statement_text']),
            'signature_data' => $v['signature_data'],
            'signed_at' => now(),
        ]);

        return response()->json([
            'message' => 'تم استلام إفادتك وتوقيعك الإلكتروني بنجاح. شكراً لتعاونكم.',
            'signed_at' => $sig->fresh()->signed_at?->format('Y-m-d H:i'),
        ]);
    }

    public function showSelfUpdate(string $type, string $token, SelfUpdateService $service): Response
    {
        $req = SelfUpdateRequest::with('school:id,name')
            ->where('token', $token)
            ->where('target_type', $type)
            ->firstOrFail();

        $currentValues = is_array($req->original_snapshot) && count($req->original_snapshot) > 0
            ? $req->original_snapshot
            : $service->snapshotForTarget($req->school_id, $req->target_type, $req->target_id, $req->target_name, $req->target_phone);

        return Inertia::render('Public/SelfUpdatePortal', [
            'updateRequest' => [
                'token' => $req->token,
                'school_name' => $req->school?->name ?? 'المدرسة',
                'target_type' => $req->target_type->value,
                'target_type_label' => $req->target_type->label(),
                'target_name' => $req->target_name,
                'target_phone' => $req->target_phone ?? '',
                'status' => $req->status->value,
                'status_label' => $req->status->label(),
                'is_expired' => $req->isExpired() && $req->status === SelfUpdateRequestStatus::PENDING,
                'expires_at' => $req->expires_at?->format('Y-m-d'),
                'fields' => $service->fieldDefinitions($req->target_type),
                'initial_values' => $currentValues,
                'submitted_payload' => $req->submitted_payload,
            ],
        ]);
    }

    public function submitSelfUpdate(SubmitSelfUpdateRequest $request, string $type, string $token): JsonResponse
    {
        $req = SelfUpdateRequest::where('token', $token)
            ->where('target_type', $type)
            ->firstOrFail();

        if ($req->status !== SelfUpdateRequestStatus::PENDING) {
            return response()->json(['message' => 'تم إرسال طلب التحديث مسبقاً.'], 422);
        }

        if ($req->isExpired()) {
            return response()->json(['message' => 'انتهت صلاحية رابط التحديث الذاتي. يرجى طلب رابط جديد من إدارة المدرسة.'], 422);
        }

        $req->update([
            'submitted_payload' => $request->validated(),
            'status' => SelfUpdateRequestStatus::SUBMITTED,
            'submitted_at' => now(),
        ]);

        return response()->json([
            'message' => 'تم إرسال بياناتك المحدثة لإدارة المدرسة للمراجعة والاعتماد. شكراً لك.',
        ]);
    }
}
