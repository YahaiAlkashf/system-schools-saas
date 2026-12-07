<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SubmitStudentIntakeRequest extends FormRequest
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
        return [
            'student_name' => ['required', 'string', 'max:255'],
            'grade' => ['nullable', 'string', 'max:100'],
            'classroom' => ['nullable', 'string', 'max:100'],
            'guardian_name' => ['required', 'string', 'max:255'],
            'parent_phone' => ['required', 'string', 'max:40'],
            'payload' => ['required', 'array'],
            'parent_signature' => [
                'nullable',
                'string',
                'max:500000',
                'regex:/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_name.required' => 'يرجى إدخال اسم الطالب الرباعي.',
            'guardian_name.required' => 'يرجى إدخال اسم ولي الأمر.',
            'parent_phone.required' => 'يرجى إدخال رقم جوال ولي الأمر.',
            'parent_signature.regex' => 'صيغة التوقيع اليدوي غير صالحة.',
        ];
    }
}
