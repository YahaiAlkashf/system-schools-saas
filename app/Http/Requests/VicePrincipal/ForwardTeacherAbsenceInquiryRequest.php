<?php

namespace App\Http\Requests\VicePrincipal;

use App\Enums\TeacherInquiryDecision;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ForwardTeacherAbsenceInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isVicePrincipal();
    }

    public function rules(): array
    {
        return [
            'vp_decision' => ['required', 'string', Rule::in(TeacherInquiryDecision::values())],
            'vp_review_notes' => ['nullable', 'string', 'max:1500'],
        ];
    }

    public function messages(): array
    {
        return [
            'vp_decision.required' => 'يرجى اختيار توصية الوكيل قبل التحويل للمدير.',
        ];
    }
}
