<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:50'],
            'classroom' => ['required', 'string', 'max:100'],
            'parent_phone' => ['required', 'string', 'max:25'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم الطالب مطلوب.',
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'classroom.required' => 'الفصل الدراسي مطلوب.',
            'parent_phone.required' => 'رقم جوال ولي الأمر مطلوب.',
        ];
    }
}
