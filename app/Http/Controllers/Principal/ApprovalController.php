<?php

namespace App\Http\Controllers\Principal;

use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\ReviewFormRecordRequest;
use App\Models\SchoolFormRecord;
use App\Services\FormApprovalService;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalController extends Controller
{
    public function __construct(private readonly FormApprovalService $approvals)
    {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $data = $this->payload($request);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('Principal/Approvals', [
            ...$data,
            'hasSavedSignature' => (bool) $request->user()->signature_data,
            'hasStamp' => (bool) $request->user()->school?->official_stamp_path,
        ]);
    }

    public function approve(ReviewFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        return $this->run($request, $schoolFormRecord, 'تم اعتماد السجل وأرشفته.', fn () => $this->approvals->approve(
            $request->user(),
            $schoolFormRecord,
            $request->validated('notes'),
        ));
    }

    public function return(ReviewFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        return $this->run($request, $schoolFormRecord, 'تمت إعادة السجل للوكيل بملاحظاتك.', fn () => $this->approvals->return(
            $request->user(),
            $schoolFormRecord,
            $request->validated('notes'),
        ));
    }

    public function close(ReviewFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        return $this->run($request, $schoolFormRecord, 'تم إغلاق السجل.', fn () => $this->approvals->close(
            $request->user(),
            $schoolFormRecord,
            $request->validated('notes'),
        ));
    }

    public function refer(ReviewFormRecordRequest $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        return $this->run($request, $schoolFormRecord, 'تمت إحالة السجل إلى إدارة التعليم.', fn () => $this->approvals->refer(
            $request->user(),
            $schoolFormRecord,
            $request->validated('notes'),
        ));
    }

    public function archive(Request $request, SchoolFormRecord $schoolFormRecord): JsonResponse
    {
        abort_unless($request->user()->isPrincipal(), 403);

        return $this->run($request, $schoolFormRecord, 'تمت أرشفة السجل.', fn () => $this->approvals->archive(
            $request->user(),
            $schoolFormRecord,
        ));
    }

    private function run(Request $request, SchoolFormRecord $record, string $message, callable $action): JsonResponse
    {
        if ($record->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا السجل.');
        }

        try {
            $action();
        } catch (DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => $message,
            'data' => $this->payload($request),
        ]);
    }

    /**
     * Everything the vice principals prepared, except drafts that were never submitted.
     *
     * @return array<string, mixed>
     */
    private function payload(Request $request): array
    {
        $records = SchoolFormRecord::query()
            ->where('school_id', $request->user()->school_id)
            ->whereNotNull('submitted_at')
            ->latest('submitted_at')
            ->get()
            ->map(fn (SchoolFormRecord $record) => $this->approvals->row($record))
            ->values();

        return ['records' => $records];
    }
}
