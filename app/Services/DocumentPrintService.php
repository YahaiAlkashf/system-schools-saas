<?php

namespace App\Services;

use App\Enums\SchoolFormStatus;
use App\Models\SchoolFormRecord;
use Illuminate\Support\Str;

/**
 * تجهيز بيانات الطباعة: الترويسة الرسمية، رمز QR للتحقق، التواقيع والختم، ومحتوى النموذج
 * بصيغة صفوف جاهزة للعرض والطباعة.
 */
class DocumentPrintService
{
    public function __construct(private readonly FormHeaderService $headers)
    {
    }

    /**
     * Ensure the record has a verification token and return the public verification URL.
     */
    public function verificationUrl(SchoolFormRecord $record): string
    {
        if (! $record->verification_token) {
            $record->forceFill(['verification_token' => Str::random(40)])->save();
        }

        return route('documents.verify', ['token' => $record->verification_token]);
    }

    /**
     * @return array<string, mixed>
     */
    public function payload(SchoolFormRecord $record): array
    {
        $record->loadMissing(['school', 'creator:id,name,signature_data', 'approver:id,name', 'submitter:id,name']);

        $school = $record->school;
        $header = $this->headers->defaults($school);
        $meta = $record->header_meta ?? [];
        $verificationUrl = $this->verificationUrl($record);

        return [
            'id' => $record->id,
            'title' => $record->title,
            'form_code' => $record->form_code,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'is_confidential' => (bool) $record->is_confidential,
            'reference' => $record->reference ?? '',
            'academic_year' => $record->academic_year ?? '',
            'semester' => $record->semester ?? '',
            'record_date' => $record->record_date ?? '',
            'subject_name' => $record->subject_name ?? '',
            'documentation_channel' => $record->documentation_channel ?? '',
            'header' => [
                'region_name' => $meta['regionName'] ?? $header['regionName'],
                'school_name' => $meta['schoolName'] ?? $header['schoolName'],
                'academic_year' => $meta['academicYear'] ?? $record->academic_year ?? '',
                'semester' => $meta['semester'] ?? $record->semester ?? '',
                'record_date' => $meta['recordDate'] ?? $record->record_date ?? '',
            ],
            'sections' => $this->sections($record),
            'signatures' => [
                'vice_principal_name' => $record->submitter?->name ?? $record->creator?->name ?? '',
                'vice_principal_signature' => $record->vp_signature_data ?? $record->creator?->signature_data,
                'vice_principal_signed_at' => $record->vp_signed_at?->format('Y-m-d H:i'),
                'principal_name' => $record->approver?->name ?? '',
                'principal_signature' => $record->approver_signature_data,
                'principal_approved_at' => $record->approved_at?->format('Y-m-d H:i'),
                'stamp_data_uri' => $school?->getOfficialStampDataUri(),
            ],
            'archive' => [
                'is_archived' => $record->archived_at !== null,
                'archived_at' => $record->archived_at?->format('Y-m-d H:i'),
            ],
            'verification' => [
                // رمز QR يرسمه الواجهة من هذا الرابط نفسه (حزمة qrcode)، فيبقى الرابط هو مصدر الحقيقة الوحيد.
                'url' => $verificationUrl,
                'code' => strtoupper(substr((string) $record->verification_token, 0, 8)),
            ],
        ];
    }

    /**
     * Flatten the saved payload into printable sections.
     *
     * @return array<int, array<string, mixed>>
     */
    private function sections(SchoolFormRecord $record): array
    {
        $payload = $record->payload ?? [];
        $sections = [];

        foreach (($payload['fields'] ?? []) as $label => $value) {
            if (is_array($value) || $value === null || $value === '') {
                continue;
            }

            $sections[] = ['type' => 'field', 'label' => (string) $label, 'value' => (string) $value];
        }

        foreach (($payload['textareas'] ?? []) as $label => $value) {
            if ($value === null || $value === '') {
                continue;
            }

            $sections[] = ['type' => 'text', 'label' => (string) $label, 'value' => (string) $value];
        }

        foreach (($payload['checklists'] ?? []) as $label => $items) {
            if (! is_array($items)) {
                continue;
            }

            $sections[] = [
                'type' => 'checklist',
                'label' => (string) $label,
                'items' => array_map(fn ($item) => [
                    'label' => (string) ($item['label'] ?? ''),
                    'choice' => (string) ($item['choice'] ?? ''),
                    'notes' => (string) ($item['notes'] ?? ''),
                ], $items),
            ];
        }

        foreach (($payload['tables'] ?? []) as $label => $rows) {
            if (! is_array($rows) || $rows === []) {
                continue;
            }

            $sections[] = [
                'type' => 'table',
                'label' => (string) $label,
                'rows' => array_map(
                    fn ($row) => is_array($row)
                        ? array_filter($row, fn ($v) => ! is_array($v) && (string) $v !== '')
                        : [],
                    $rows
                ),
            ];
        }

        return $sections;
    }

    /**
     * Whether the record is in a state that can be printed as an official document.
     */
    public function isPrintable(SchoolFormRecord $record): bool
    {
        return in_array($record->status, [
            SchoolFormStatus::PENDING_APPROVAL,
            SchoolFormStatus::ISSUED,
            SchoolFormStatus::CLOSED_OR_ARCHIVED,
            SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT,
        ], true);
    }
}
