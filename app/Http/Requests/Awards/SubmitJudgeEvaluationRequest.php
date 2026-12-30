<?php

namespace App\Http\Requests\Awards;

use Illuminate\Foundation\Http\FormRequest;

class SubmitJudgeEvaluationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isJudge() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'criteria_scores' => ['required', 'array', 'min:1'],
            'criteria_scores.*' => ['required', 'numeric', 'min:0', 'max:100'],
            'strengths' => ['nullable', 'string', 'max:2000'],
            'recommendations' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
