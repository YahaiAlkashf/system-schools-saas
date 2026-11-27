<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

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
            'name.unique' => 'اسم المدرسة مسجل مسبقاً.',
            'name.max' => 'اسم المدرسة يجب ألا يتجاوز 255 حرفاً.',
            'admin_email.email' => 'صيغة بريد المشرف غير صالحة.',
            'admin_email.unique' => 'بريد المشرف مسجل مسبقاً لمستخدم آخر.',
        ];
    }
}
