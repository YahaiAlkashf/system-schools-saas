<?php

namespace App\Http\Requests\Student;

use App\Enums\QuduratTrack;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SubmitQuduratAttemptRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isStudent();
    }

    public function rules(): array
    {
        return [
            'track' => ['required', Rule::enum(QuduratTrack::class)],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:14400'],
            'answers' => ['required', 'array', 'min:1', 'max:100'],
            'answers.*.question_id' => ['required', 'integer', 'exists:qudurat_questions,id'],
            'answers.*.selected_index' => ['required', 'integer', 'min:0', 'max:3'],
        ];
    }
}
