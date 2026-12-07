<?php

namespace App\Services;

use App\Enums\FormConfidentiality;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Models\CustomFormTemplate;
use App\Models\SchoolFormRecord;
use App\Models\SchoolFormRecordHistory;
use App\Models\User;

class SchoolFormRecordService
{
    private const GOVERNANCE_FIELDS = [
        'priority',
        'due_date',
        'reference',
        'impact_indicator',
        'form_scope',
    ];

    /**
     * Create or update a form record and write its history row. Shared by the principal and
     * the vice principal so both roles save identical records.
     *
     * @param  array<string, mixed>  $validated
     */
    public function save(User $user, array $validated, ?SchoolFormRecord $record = null): SchoolFormRecord
    {
        $schoolId = (int) $user->school_id;
        $meta = $this->resolveFormMetadata($validated, $schoolId);
        $status = SchoolFormStatus::tryFrom($validated['status'] ?? '') ?? ($record?->status ?? SchoolFormStatus::DRAFT);

        $attributes = [
            'department' => $meta['department'],
            'section' => $meta['section'],
            'form_key' => $meta['form_key'],
            'custom_template_id' => $meta['custom_template_id'],
            'form_code' => $meta['form_code'],
            'title' => trim((string) ($validated['title'] ?? '')) ?: $meta['default_title'],
            'status' => $status,
            'academic_year' => $validated['academic_year'] ?? $record?->academic_year,
            'semester' => $validated['semester'] ?? $record?->semester,
            'record_date' => $validated['record_date'] ?? $record?->record_date,
            'subject_name' => $validated['subject_name'] ?? $record?->subject_name,
            'is_confidential' => $meta['is_confidential'],
            'header_meta' => $validated['header_meta'] ?? $record?->header_meta ?? [],
            'payload' => $validated['payload'] ?? $record?->payload ?? [],
        ];

        foreach (self::GOVERNANCE_FIELDS as $field) {
            if (array_key_exists($field, $validated)) {
                $attributes[$field] = $validated[$field];
            }
        }

        if (! empty($validated['documentation_channel'])) {
            $attributes['documentation_channel'] = $validated['documentation_channel'];
        }

        if (! empty($validated['confidentiality_level'])) {
            $level = FormConfidentiality::from($validated['confidentiality_level']);
            $attributes['confidentiality_level'] = $level->value;
            $attributes['is_confidential'] = $level === FormConfidentiality::CONFIDENTIAL;
        }

        if ($record === null) {
            $attributes['school_id'] = $schoolId;
            $attributes['created_by'] = $user->id;
            $attributes['issued_at'] = $status === SchoolFormStatus::ISSUED ? now() : null;
            $record = SchoolFormRecord::create($attributes);
            $this->logHistory($record, $user, 'created', null, $status);

            return $record;
        }

        $fromStatus = $record->status;
        $issuedAt = $record->issued_at;

        if ($status === SchoolFormStatus::ISSUED && ! $issuedAt) {
            $issuedAt = now();
        } elseif ($status === SchoolFormStatus::DRAFT) {
            $issuedAt = null;
        }

        $attributes['issued_at'] = $issuedAt;
        $record->update($attributes);
        $this->logHistory($record, $user, 'updated', $fromStatus, $status);

        return $record;
    }

    public function logHistory(
        SchoolFormRecord $record,
        ?User $user,
        string $action,
        ?SchoolFormStatus $from = null,
        ?SchoolFormStatus $to = null,
        ?string $notes = null,
    ): SchoolFormRecordHistory {
        return SchoolFormRecordHistory::create([
            'school_form_record_id' => $record->id,
            'user_id' => $user?->id,
            'action' => $action,
            'from_status' => $from?->value,
            'to_status' => $to?->value,
            'notes' => $notes,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function serialize(SchoolFormRecord $record): array
    {
        return [
            'id' => $record->id,
            'department' => $record->department->value,
            'department_label' => $record->department->label(),
            'section' => $record->section,
            'form_key' => $record->form_key?->value ?? ($record->custom_template_id ? 'custom_'.$record->custom_template_id : null),
            'custom_template_id' => $record->custom_template_id,
            'is_custom' => $record->custom_template_id !== null,
            'form_code' => $record->form_code,
            'title' => $record->title,
            'status' => $record->status->value,
            'status_label' => $record->status->label(),
            'academic_year' => $record->academic_year ?? '',
            'semester' => $record->semester ?? '',
            'record_date' => $record->record_date ?? '',
            'subject_name' => $record->subject_name ?? '',
            'is_confidential' => (bool) $record->is_confidential,
            'confidentiality_level' => $record->confidentiality_level
                ?? ($record->is_confidential ? FormConfidentiality::CONFIDENTIAL->value : FormConfidentiality::NOT_CONFIDENTIAL->value),
            'priority' => $record->priority ?? '',
            'due_date' => $record->due_date?->toDateString() ?? '',
            'reference' => $record->reference ?? '',
            'documentation_channel' => $record->documentation_channel ?? '',
            'impact_indicator' => $record->impact_indicator ?? '',
            'form_scope' => $record->form_scope ?? '',
            'header_meta' => $record->header_meta ?? [],
            'payload' => $record->payload ?? [],
            'issued_at' => $record->issued_at?->toIso8601String(),
            'updated_at' => $record->updated_at?->format('Y-m-d'),
        ];
    }

    /**
     * Resolve form metadata for either a built-in SchoolFormKey or a school's CustomFormTemplate.
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    public function resolveFormMetadata(array $validated, int $schoolId): array
    {
        if (! empty($validated['custom_template_id'])) {
            $template = CustomFormTemplate::query()
                ->where('school_id', $schoolId)
                ->findOrFail($validated['custom_template_id']);

            return [
                'department' => $template->department,
                'section' => $template->section,
                'form_key' => null,
                'custom_template_id' => $template->id,
                'form_code' => $template->code,
                'default_title' => $template->title,
                'is_confidential' => (bool) $template->is_confidential,
            ];
        }

        $formKey = SchoolFormKey::from($validated['form_key']);

        return [
            'department' => $formKey->department(),
            'section' => $formKey->section(),
            'form_key' => $formKey,
            'custom_template_id' => null,
            'form_code' => $formKey->code(),
            'default_title' => $formKey->label(),
            'is_confidential' => $formKey->isConfidential(),
        ];
    }
}
