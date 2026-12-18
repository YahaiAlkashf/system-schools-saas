<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateSchoolUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        $userId = $this->route('user')?->id ?? $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'national_id' => [
                'nullable',
                'string',
                'max:20',
                Rule::unique('users', 'national_id')->ignore($userId),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['nullable', 'string', 'min:6'],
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
            'name.required' => 'اسم المستخدم مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل لمستخدم آخر.',
            'national_id.unique' => 'رقم الهوية مسجل لمستخدم آخر.',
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
            $targetUser = $this->route('user');
            $schoolId = $targetUser?->school_id;
            $userId = $targetUser?->id ?? $targetUser;

            if ($schoolId && User::where('school_id', $schoolId)
                ->where('role', UserRole::PRINCIPAL->value)
                ->where('id', '!=', $userId)
                ->exists()) {
                $validator->errors()->add('role', 'لا يمكن إضافة أكثر من مدير واحد لنفس المدرسة.');
            }
        });
    }
}
