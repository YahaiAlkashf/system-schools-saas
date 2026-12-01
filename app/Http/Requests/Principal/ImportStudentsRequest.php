<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportStudentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'default_academic_year' => ['required', 'string', 'max:50'],
            'duplicate_mode' => ['required', 'string', Rule::in(['update', 'skip'])],
            'rows' => ['required', 'array', 'min:1', 'max:2000'],
            'rows.*.name' => ['nullable', 'string', 'max:255'],
            'rows.*.national_id' => ['nullable', 'string', 'max:30'],
            'rows.*.birth_date' => ['nullable', 'string', 'max:30'],
            'rows.*.nationality' => ['nullable', 'string', 'max:60'],
            'rows.*.academic_year' => ['nullable', 'string', 'max:50'],
            'rows.*.grade' => ['nullable', 'string', 'max:60'],
            'rows.*.classroom' => ['nullable', 'string', 'max:100'],
            'rows.*.guardian_name' => ['nullable', 'string', 'max:255'],
            'rows.*.guardian_relation' => ['nullable', 'string', 'max:50'],
            'rows.*.parent_phone' => ['nullable', 'string', 'max:30'],
            'rows.*.emergency_phone' => ['nullable', 'string', 'max:30'],
            'rows.*.health_status' => ['nullable', 'string', 'max:120'],
            'rows.*.chronic_diseases' => ['nullable', 'string', 'max:1000'],
            'rows.*.transport_type' => ['nullable', 'string', 'max:60'],
            'rows.*.address' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'default_academic_year.required' => 'يرجى تحديد العام الدراسي الافتراضي.',
            'rows.required' => 'لا توجد صفوف طلاب صالحة للاستيراد.',
            'rows.min' => 'يجب أن يحتوي الملف على طالب واحد على الأقل.',
            'rows.max' => 'الحد الأقصى للاستيراد في الدفعة الواحدة هو 2000 طالب.',
        ];
    }
}
