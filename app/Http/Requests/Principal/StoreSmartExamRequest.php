<?php

namespace App\Http\Requests\Principal;

use App\Enums\ExamStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSmartExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:200'],
            'subject_name' => ['required', 'string', 'max:120'],
            'grade_name' => ['required', 'string', 'max:80'],
            'exam_date' => ['nullable', 'date'],
            'duration_min' => ['nullable', 'integer', 'min:10', 'max:240'],
            'status' => ['nullable', Rule::enum(ExamStatus::class)],
            'question_ids' => ['required', 'array', 'min:1'],
            'question_ids.*' => ['integer', 'exists:school_question_bank,id'],
        ];
    }
}
