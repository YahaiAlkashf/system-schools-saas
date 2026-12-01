<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStampRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'stamp' => ['required', 'file', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'stamp.required' => 'يرجى اختيار صورة الختم الرسمي.',
            'stamp.image' => 'يجب أن يكون الملف المرفوع صورة صالحة.',
            'stamp.mimes' => 'الصيغ المدعومة للختم هي: PNG أو JPG أو WEBP.',
            'stamp.max' => 'حجم صورة الختم يجب ألا يتجاوز 2 ميجابايت.',
        ];
    }
}
