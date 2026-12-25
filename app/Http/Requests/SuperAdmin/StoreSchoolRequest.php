<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\EducationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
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
            'is_active' => ['nullable', 'boolean'],
            'stage' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'admin_email' => ['nullable', 'email', 'max:255', 'unique:users,email'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم المدرسة مطلوب.',
            'education_type.required' => 'نوع التعليم مطلوب (حكومي / أهلي / عالمي).',
            'education_type.in' => 'نوع التعليم يجب أن يكون حكومي أو أهلي أو عالمي.',
            'name.unique' => 'اسم المدرسة مسجل مسبقاً.',
            'name.max' => 'اسم المدرسة يجب ألا يتجاوز 255 حرفاً.',
            'admin_email.email' => 'صيغة بريد المشرف غير صالحة.',
            'admin_email.unique' => 'بريد المشرف مسجل مسبقاً لمستخدم آخر.',
        ];
    }
}
