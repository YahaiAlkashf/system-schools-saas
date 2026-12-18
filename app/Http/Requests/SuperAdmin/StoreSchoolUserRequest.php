<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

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
            'national_id' => ['nullable', 'string', 'max:20', 'unique:users,national_id'],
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
                    UserRole::STUDENT->value,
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
            'national_id.unique' => 'رقم الهوية مسجل مسبقاً لمستخدم آخر.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
            'role.required' => 'الدور الوظيفي مطلوب.',
            'role.in' => 'الدور الوظيفي المحدد غير صالح لمنسوبي المدرسة.',
            'subject.required' => 'مادة التخصص مطلوبة للمعلم.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($this->input('role') !== UserRole::PRINCIPAL->value) {
                return;
            }
            $schoolId = $this->route('school')?->id ?? $this->input('school_id');
            if ($schoolId && User::where('school_id', $schoolId)->where('role', UserRole::PRINCIPAL->value)->exists()) {
                $validator->errors()->add('role', 'لا يمكن إضافة أكثر من مدير واحد لنفس المدرسة.');
            }
        });
    }
}
