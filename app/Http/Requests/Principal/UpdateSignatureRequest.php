<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSignatureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'signature_data' => [
                'required',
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
            'signature_data.required' => 'يرجى رسم التوقيع قبل الحفظ.',
            'signature_data.regex' => 'صيغة صورة التوقيع غير صالحة.',
            'signature_data.max' => 'حجم بيانات التوقيع كبير جداً.',
        ];
    }
}
