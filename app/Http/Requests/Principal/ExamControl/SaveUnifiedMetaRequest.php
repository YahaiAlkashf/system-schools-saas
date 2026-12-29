<?php

namespace App\Http\Requests\Principal\ExamControl;

use App\Enums\ExamControlTerm;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveUnifiedMetaRequest extends FormRequest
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
            'academic_year' => ['required', 'string', 'max:40'],
            'term' => ['required', Rule::enum(ExamControlTerm::class)],
            'committee_chair' => ['nullable', 'string', 'max:160'],
            'control_head' => ['nullable', 'string', 'max:160'],
            'total_students' => ['required', 'integer', 'min:0', 'max:100000'],
            'total_halls' => ['required', 'integer', 'min:0', 'max:1000'],
            'total_proctors' => ['required', 'integer', 'min:0', 'max:1000'],
            'exams_start_date' => ['nullable', 'date'],
            'exams_end_date' => ['nullable', 'date', 'after_or_equal:exams_start_date'],
        ];
    }
}
