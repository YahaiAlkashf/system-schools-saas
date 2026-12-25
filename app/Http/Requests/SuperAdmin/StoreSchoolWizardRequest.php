<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\EducationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolWizardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', 'unique:schools,name'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
            'is_complex' => ['nullable', 'boolean'],
            'branches' => ['nullable', 'array'],
            'branches.*.name' => ['required_with:branches', 'string', 'max:255'],
            'branches.*.ministry_code' => ['nullable', 'string', 'max:40'],
            'education_type' => ['required', Rule::enum(EducationType::class)],
            'stage' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'principal_name' => ['nullable', 'string', 'max:160'],
            'principal_email' => ['required', 'string', 'max:255'],
            'principal_phone' => ['nullable', 'string', 'max:30'],
            'principal_password' => ['nullable', 'string', 'min:6', 'max:100'],
            'subscription_plan_id' => ['required', 'integer', 'exists:subscription_plans,id'],
            'auto_activate_on_sign' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم المدرسة مطلوب.',
            'education_type.required' => 'نوع التعليم مطلوب.',
            'principal_email.required' => 'بريد أو رقم هوية مدير المدرسة مطلوب.',
            'subscription_plan_id.required' => 'يرجى اختيار باقة للمدرسة.',
        ];
    }
}
