<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Http\Controllers\Controller;
use App\Http\Requests\VicePrincipal\StoreSignatureLinkRequest;
use App\Http\Requests\VicePrincipal\SubmitFormRecordRequest;
use App\Models\FormSignatureLink;
use App\Models\SchoolFormRecord;
use App\Services\FormApprovalService;
use App\Services\FormSignatureLinkService;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function __construct(
        private readonly FormApprovalService $approvals,
        private readonly FormSignatureLinkService $links,
    ) {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $data = $this->payload($request);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('VicePrincipal/Approvals', [
            ...$data,
            'hasSavedSignature' => (bool) $request->user()->signature_data,
        ]);
    }

    public function submit(SubmitFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeOwn($request, $schoolFormRecord);

        try {
            $this->approvals->submit($request->user(), $schoolFormRecord, $request->validated('signature_data'));
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'تم رفع السجل لاعتماد مدير المدرسة.',
            'data' => $this->payload($request),
        ]);
    }

    public function archive(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeOwn($request, $schoolFormRecord);

        try {
            $this->approvals->archive($request->user(), $schoolFormRecord);
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'تمت أرشفة السجل.',
            'data' => $this->payload($request),
        ]);
    }

    public function storeLink(StoreSignatureLinkRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        $this->authorizeOwn($request, $schoolFormRecord);

        try {
            $result = $this->links->create(
                $request->user(),
                $schoolFormRecord,
                trim($request->validated('signer_name')),
                $request->validated('signer_role'),
                (int) ($request->validated('valid_days') ?? 7),
            );
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'تم إنشاء رابط التوقيع. انسخه وشاركه مع الموقّع بنفسك، لن يُرسل النظام أي رسالة.',
            // الرابط الكامل يظهر مرة واحدة فقط لأن النظام يحفظ بصمته ولا يحفظه.
            'url' => $result['url'],
            'data' => $this->payload($request),
        ], 201);
    }

    public function revokeLink(Request $request, FormSignatureLink $link): JsonResponse
    {
        $this->authorizeOwn($request, $link->record);

        try {
            $this->links->revoke($request->user(), $link);
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'تم إلغاء رابط التوقيع.',
            'data' => $this->payload($request),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Request $request): array
    {
        $records = SchoolFormRecord::query()
            ->where('school_id', $request->user()->school_id)
            ->where('created_by', $request->user()->id)
            ->latest('updated_at')
            ->get()
            ->map(fn (SchoolFormRecord $record) => $this->approvals->row($record))
            ->values();

        return ['records' => $records];
    }

    private function authorizeOwn(Request $request, SchoolFormRecord $record): void
    {
        $user = $request->user();

        if ($record->school_id !== $user->school_id || $record->created_by !== $user->id) {
            abort(403, 'لا يمكنك التصرف في سجل لم تنشئه.');
        }
    }
}
