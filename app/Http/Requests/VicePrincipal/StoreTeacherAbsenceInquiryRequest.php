<?php

namespace App\Http\Requests\VicePrincipal;

use App\Enums\TeacherInquiryType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTeacherAbsenceInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) ($this->user()?->isVicePrincipal() || $this->user()?->isPrincipal());
    }

    public function rules(): array
    {
        return [
            'teacher_id' => ['required', 'integer', 'exists:users,id'],
            'inquiry_type' => ['required', 'string', Rule::in(TeacherInquiryType::values())],
            'incident_date' => ['required', 'date'],
            'period_number' => ['nullable', 'integer', 'min:1', 'max:10'],
            'subject_name' => ['nullable', 'string', 'max:120'],
            'teacher_phone' => ['nullable', 'string', 'max:30'],
            'vp_initial_notes' => ['nullable', 'string', 'max:1000'],
            'send_whatsapp' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'teacher_id.required' => 'يرجى اختيار المعلم.',
            'inquiry_type.required' => 'يرجى تحديد نوع الاستفسار.',
            'incident_date.required' => 'يرجى تحديد تاريخ الواقعة.',
        ];
    }
}
