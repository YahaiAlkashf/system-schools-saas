<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'school_id' => ['required', 'exists:schools,id'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:6'],
            'role' => [
                'required',
                Rule::in([
                    UserRole::PRINCIPAL->value,
                    UserRole::VICE_PRINCIPAL->value,
                    UserRole::COUNSELOR->value,
                    UserRole::TEACHER->value,
                    UserRole::ADMIN_STAFF->value,
                ]),
            ],
            'subject' => [
                'nullable',
                Rule::requiredIf(fn () => $this->input('role') === UserRole::TEACHER->value),
                'string',
                'max:100',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'school_id.required' => 'المدرسة مطلوبة.',
            'school_id.exists' => 'المدرسة المحددة غير موجودة.',
            'name.required' => 'اسم المستخدم مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.email' => 'صيغة البريد الإلكتروني غير صالحة.',
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً لمستخدم آخر.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
            'role.required' => 'الدور الوظيفي مطلوب.',
            'role.in' => 'الدور الوظيفي المحدد غير صالح لمنسوبي المدرسة.',
            'subject.required' => 'مادة التخصص مطلوبة للمعلم.',
        ];
    }
}
