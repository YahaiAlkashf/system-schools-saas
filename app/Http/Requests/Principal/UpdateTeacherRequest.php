<?php

namespace App\Http\Requests\Principal;

use App\Enums\StaffTypeCode;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeacherRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $userId = $this->route('user')?->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'staff_type_code' => ['nullable', Rule::in(array_map(fn (StaffTypeCode $c) => $c->value, StaffTypeCode::teacherPortalTypes()))],
            'subject' => ['required', 'string', 'max:100'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'job_number' => ['nullable', 'string', 'max:30'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'rank_level' => ['nullable', 'string', 'max:60'],
            'current_work' => ['nullable', 'string', 'max:100'],
            'specialty' => ['nullable', 'string', 'max:100'],
            'qualification' => ['nullable', 'string', 'max:80'],
            'qualification_date' => ['nullable', 'string', 'max:30'],
            'professional_license' => ['nullable', 'string', 'max:20'],
            'weekly_quota' => ['nullable', 'integer', 'min:0', 'max:45'],
            'hire_date' => ['nullable', 'string', 'max:30'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', 'min:6'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'اسم المعلم مطلوب.',
            'subject.required' => 'المادة الدراسية مطلوبة.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل لمستخدم آخر.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ];
    }
}
