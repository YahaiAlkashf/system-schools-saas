<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\SchoolFormRecord;
use App\Services\DocumentPrintService;
use Inertia\Inertia;
use Inertia\Response;

class DocumentVerificationController extends Controller
{
    public function __construct(private readonly DocumentPrintService $documents)
    {
    }

    /**
     * صفحة التحقق العامة التي يفتحها رمز QR المطبوع: تؤكد أن المستند صادر من المدرسة،
     * وتعرض من وقّعه ومتى. لا تعرض محتوى المستند.
     */
    public function show(string $token): Response
    {
        $record = SchoolFormRecord::query()
            ->with(['school:id,name', 'creator:id,name', 'approver:id,name', 'submitter:id,name'])
            ->where('verification_token', $token)
            ->first();

        if (! $record) {
            return Inertia::render('Public/VerifyDocument', ['document' => null, 'code' => null]);
        }

        $payload = $this->documents->payload($record);

        return Inertia::render('Public/VerifyDocument', [
            'code' => $payload['verification']['code'],
            'document' => [
                'title' => $record->title,
                'form_code' => $record->form_code,
                'status' => $record->status->value,
                'status_label' => $record->status->label(),
                'reference' => $record->reference ?? '',
                'is_confidential' => (bool) $record->is_confidential,
                'school_name' => $record->school?->name ?? '',
                'department' => $record->department->label(),
                'is_archived' => $record->archived_at !== null,
                'archived_at' => $record->archived_at?->format('Y-m-d H:i'),
                'signatures' => [
                    'vice_principal_name' => $payload['signatures']['vice_principal_name'],
                    'vice_principal_signed_at' => $payload['signatures']['vice_principal_signed_at'],
                    'principal_name' => $payload['signatures']['principal_name'],
                    'principal_approved_at' => $payload['signatures']['principal_approved_at'],
                ],
                'is_genuine' => $record->approved_at !== null,
            ],
        ]);
    }
}
