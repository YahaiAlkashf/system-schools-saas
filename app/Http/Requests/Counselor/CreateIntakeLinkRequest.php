<?php

namespace App\Http\Requests\Counselor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateIntakeLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isCounselor() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'student_id' => [
                'nullable',
                'integer',
                Rule::exists('students', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'student_name' => ['nullable', 'required_without:student_id', 'string', 'max:255'],
            'grade' => ['nullable', 'string', 'max:100'],
            'classroom' => ['nullable', 'string', 'max:100'],
            'parent_phone' => ['nullable', 'string', 'max:40'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_id.exists' => 'الطالب المختار غير موجود ضمن طلاب مدرستك.',
            'student_name.required_without' => 'يرجى اختيار طالب من القائمة أو كتابة اسم الطالب.',
        ];
    }
}
