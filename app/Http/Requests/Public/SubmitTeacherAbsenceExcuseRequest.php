<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SubmitTeacherAbsenceExcuseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'teacher_excuse' => ['required', 'string', 'min:5', 'max:3000'],
            'teacher_signature' => ['required', 'string', 'max:500000', 'starts_with:data:image/'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:4096'],
        ];
    }

    public function messages(): array
    {
        return [
            'teacher_excuse.required' => 'يرجى كتابة العذر أو التوضيح قبل الإرسال.',
            'teacher_excuse.min' => 'يرجى كتابة عذر واضح لا يقل عن 5 أحرف.',
            'teacher_signature.required' => 'يرجى رسم التوقيع الإلكتروني قبل الإرسال.',
            'teacher_signature.starts_with' => 'صيغة التوقيع غير صالحة.',
            'attachment.mimes' => 'المرفق يجب أن يكون صورة (JPG/PNG/WEBP) أو ملف PDF.',
            'attachment.max' => 'حجم المرفق يجب ألا يتجاوز 4 ميجابايت.',
        ];
    }
}
