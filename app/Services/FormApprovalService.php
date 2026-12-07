<?php

namespace App\Services;

use App\Enums\SchoolFormStatus;
use App\Models\SchoolFormRecord;
use App\Models\User;
use DomainException;

/**
 * دورة الاعتماد على مرحلتين فقط: الوكيل يعدّ ويوقّع ويرفع، ثم مدير المدرسة يعتمد بالختم أو يعيد
 * بملاحظات. المدير وحده يغلق السجل أو يحيله إلى إدارة التعليم. الأرشفة تتم تلقائياً عند الاعتماد،
 * ويمكن أيضاً أرشفة السجل يدوياً.
 */
class FormApprovalService
{
    public function __construct(private readonly SchoolFormRecordService $records)
    {
    }

    /**
     * الوكيل يرفع السجل للاعتماد بتوقيعه.
     */
    public function submit(User $vicePrincipal, SchoolFormRecord $record, ?string $signature = null): SchoolFormRecord
    {
        if (! $record->status->isEditable()) {
            throw new DomainException('لا يمكن رفع هذا السجل للاعتماد في حالته الحالية.');
        }

        $signature = $signature ?: $vicePrincipal->signature_data;

        if (! $signature) {
            throw new DomainException('يرجى حفظ توقيعك اليدوي في الإعدادات أو رسمه قبل رفع النموذج للاعتماد.');
        }

        $from = $record->status;

        $record->forceFill([
            'status' => SchoolFormStatus::PENDING_APPROVAL,
            'submitted_by' => $vicePrincipal->id,
            'submitted_at' => now(),
            'vp_signature_data' => $signature,
            'vp_signed_at' => now(),
            'review_notes' => null,
        ])->save();

        $this->records->logHistory($record, $vicePrincipal, 'submitted', $from, SchoolFormStatus::PENDING_APPROVAL);

        return $record;
    }

    /**
     * المدير يعتمد السجل، فيُؤرشف تلقائياً.
     */
    public function approve(User $principal, SchoolFormRecord $record, ?string $notes = null): SchoolFormRecord
    {
        $this->requireStatus($record, [SchoolFormStatus::PENDING_APPROVAL], 'هذا السجل ليس بانتظار الاعتماد.');

        $record->forceFill([
            'status' => SchoolFormStatus::ISSUED,
            'issued_at' => now(),
            'approver_id' => $principal->id,
            'approved_at' => now(),
            'approver_signature_data' => $principal->signature_data,
            'review_notes' => $notes,
            'archived_at' => now(),
            'archived_by' => $principal->id,
        ])->save();

        $this->records->logHistory($record, $principal, 'approved', SchoolFormStatus::PENDING_APPROVAL, SchoolFormStatus::ISSUED, $notes);
        $this->records->logHistory($record, $principal, 'archived', SchoolFormStatus::ISSUED, SchoolFormStatus::ISSUED, 'أرشفة تلقائية بعد الاعتماد.');

        return $record;
    }

    /**
     * المدير يعيد السجل للوكيل بملاحظات التعديل.
     */
    public function return(User $principal, SchoolFormRecord $record, string $notes): SchoolFormRecord
    {
        $this->requireStatus($record, [SchoolFormStatus::PENDING_APPROVAL], 'هذا السجل ليس بانتظار الاعتماد.');

        $record->forceFill([
            'status' => SchoolFormStatus::RETURNED,
            'review_notes' => $notes,
        ])->save();

        $this->records->logHistory($record, $principal, 'returned', SchoolFormStatus::PENDING_APPROVAL, SchoolFormStatus::RETURNED, $notes);

        return $record;
    }

    /**
     * المدير وحده يغلق السجل المعتمد.
     */
    public function close(User $principal, SchoolFormRecord $record, ?string $notes = null): SchoolFormRecord
    {
        $this->requireStatus($record, [SchoolFormStatus::ISSUED], 'يمكن إغلاق السجل المعتمد فقط.');

        return $this->finish($principal, $record, SchoolFormStatus::CLOSED_OR_ARCHIVED, 'closed', $notes);
    }

    /**
     * المدير وحده يحيل السجل المعتمد إلى إدارة التعليم.
     */
    public function refer(User $principal, SchoolFormRecord $record, ?string $notes = null): SchoolFormRecord
    {
        $this->requireStatus($record, [SchoolFormStatus::ISSUED], 'يمكن إحالة السجل المعتمد فقط.');

        return $this->finish($principal, $record, SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT, 'referred', $notes);
    }

    /**
     * أرشفة يدوية لسجل معتمد أو مغلق أو محال لم يؤرشف بعد.
     */
    public function archive(User $user, SchoolFormRecord $record): SchoolFormRecord
    {
        $this->requireStatus($record, [
            SchoolFormStatus::ISSUED,
            SchoolFormStatus::CLOSED_OR_ARCHIVED,
            SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT,
        ], 'يمكن أرشفة السجلات المعتمدة أو المغلقة أو المحالة فقط.');

        if ($record->archived_at) {
            throw new DomainException('هذا السجل مؤرشف بالفعل.');
        }

        $record->forceFill([
            'archived_at' => now(),
            'archived_by' => $user->id,
        ])->save();

        $this->records->logHistory($record, $user, 'archived', $record->status, $record->status, 'أرشفة يدوية.');

        return $record;
    }

    private function finish(User $principal, SchoolFormRecord $record, SchoolFormStatus $to, string $action, ?string $notes): SchoolFormRecord
    {
        $from = $record->status;

        $record->forceFill([
            'status' => $to,
            'review_notes' => $notes ?: $record->review_notes,
            'archived_at' => $record->archived_at ?? now(),
            'archived_by' => $record->archived_by ?? $principal->id,
        ])->save();

        $this->records->logHistory($record, $principal, $action, $from, $to, $notes);

        return $record;
    }

    /**
     * @param  array<int, SchoolFormStatus>  $allowed
     */
    private function requireStatus(SchoolFormRecord $record, array $allowed, string $message): void
    {
        if (! in_array($record->status, $allowed, true)) {
            throw new DomainException($message);
        }
    }

    /**
     * Compact row used by both approval pages.
     *
     * @return array<string, mixed>
     */
    public function row(SchoolFormRecord $record): array
    {
        $record->loadMissing(['creator:id,name', 'approver:id,name', 'signatureLinks']);

        return [
            'id' => $record->id,
            'title' => $record->title,
            'form_code' => $record->form_code,
            'form_key' => $record->form_key?->value,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'reference' => $record->reference ?? '',
            'is_confidential' => (bool) $record->is_confidential,
            'creator_name' => $record->creator?->name ?? '',
            'approver_name' => $record->approver?->name ?? '',
            'submitted_at' => $record->submitted_at?->format('Y-m-d H:i'),
            'approved_at' => $record->approved_at?->format('Y-m-d H:i'),
            'review_notes' => $record->review_notes ?? '',
            'is_archived' => $record->archived_at !== null,
            'archived_at' => $record->archived_at?->format('Y-m-d H:i'),
            'updated_at' => $record->updated_at?->format('Y-m-d'),
            'signature_links' => $record->signatureLinks->map(fn ($link) => [
                'id' => $link->id,
                'signer_name' => $link->signer_name,
                'signer_role' => $link->signer_role ?? '',
                'state' => $link->stateLabel(),
                'is_usable' => $link->isUsable(),
                'expires_at' => $link->expires_at?->format('Y-m-d'),
                'signed_at' => $link->signed_at?->format('Y-m-d H:i'),
            ])->values()->all(),
        ];
    }
}
