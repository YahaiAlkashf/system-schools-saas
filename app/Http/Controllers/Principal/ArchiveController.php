<?php

namespace App\Http\Controllers\Principal;

use App\Enums\SchoolFormStatus;
use App\Http\Controllers\Controller;
use App\Models\SchoolFormRecord;
use App\Services\DocumentPrintService;
use App\Services\FormApprovalService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ArchiveController extends Controller
{
    public function __construct(
        private readonly FormApprovalService $approvals,
        private readonly DocumentPrintService $documents,
    ) {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $data = $this->payload($request);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('Principal/Archive', [
            ...$data,
            'baseUrl' => '/principal/archive',
            'printBaseUrl' => '/principal/documents',
        ]);
    }

    public function printDocument(Request $request, SchoolFormRecord $schoolFormRecord): Response
    {
        if ($schoolFormRecord->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بالوصول إلى هذا المستند.');
        }

        abort_unless($this->documents->isPrintable($schoolFormRecord), 422, 'لا يمكن طباعة هذا المستند قبل رفعه للاعتماد.');

        return Inertia::render('Shared/DocumentPrint', [
            'document' => $this->documents->payload($schoolFormRecord),
            'backUrl' => '/principal/archive',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Request $request): array
    {
        $query = SchoolFormRecord::query()
            ->where('school_id', $request->user()->school_id)
            ->whereIn('status', [
                SchoolFormStatus::ISSUED->value,
                SchoolFormStatus::CLOSED_OR_ARCHIVED->value,
                SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT->value,
            ]);

        if ($status = SchoolFormStatus::tryFrom((string) $request->input('status', ''))) {
            $query->where('status', $status->value);
        }

        if ($search = trim((string) $request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('form_code', 'like', "%{$search}%")
                    ->orWhere('reference', 'like', "%{$search}%");
            });
        }

        $records = $query->latest('archived_at')->latest('updated_at')->get()
            ->map(fn (SchoolFormRecord $record) => $this->approvals->row($record))
            ->values();

        return [
            'records' => $records,
            'statusOptions' => [
                SchoolFormStatus::ISSUED->value => SchoolFormStatus::ISSUED->label(),
                SchoolFormStatus::CLOSED_OR_ARCHIVED->value => SchoolFormStatus::CLOSED_OR_ARCHIVED->label(),
                SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT->value => SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT->label(),
            ],
        ];
    }
}
