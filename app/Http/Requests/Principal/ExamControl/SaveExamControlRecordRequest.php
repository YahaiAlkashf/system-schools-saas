<?php

namespace App\Http\Requests\Principal\ExamControl;

use App\Enums\ExamControlRecordStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveExamControlRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'subbag_id' => ['required', 'string', 'max:20'],
            'record_code' => ['required', 'string', 'max:30'],
            'record_title' => ['required', 'string', 'max:255'],
            'academic_year' => ['nullable', 'string', 'max:40'],
            'record_date' => ['nullable', 'date'],
            'prepared_by' => ['nullable', 'string', 'max:160'],
            'approved_by' => ['nullable', 'string', 'max:160'],
            'status' => ['required', Rule::enum(ExamControlRecordStatus::class)],
            'summary' => ['nullable', 'string', 'max:2000'],
            'rows' => ['nullable', 'array', 'max:200'],
            'meta' => ['nullable', 'array'],
            'meta.present_count' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'meta.absent_count' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'meta.papers_count' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'meta.signature_data' => ['nullable', 'string', 'max:200000'],
            'meta.is_sensitive' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
