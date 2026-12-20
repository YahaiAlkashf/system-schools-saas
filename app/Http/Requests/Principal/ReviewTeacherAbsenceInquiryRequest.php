<?php

namespace App\Http\Requests\Principal;

use App\Enums\TeacherInquiryDecision;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewTeacherAbsenceInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isPrincipal();
    }

    public function rules(): array
    {
        return [
            'action' => ['required', 'string', Rule::in(['approve', 'return'])],
            'principal_decision' => ['nullable', 'string', Rule::in(TeacherInquiryDecision::values())],
            'principal_notes' => ['nullable', 'string', 'max:1500'],
        ];
    }

    public function messages(): array
    {
        return [
            'action.required' => 'يرجى تحديد إجراء الاعتماد أو الإرجاع.',
        ];
    }
}
