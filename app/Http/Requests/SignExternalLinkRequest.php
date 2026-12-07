<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SignExternalLinkRequest extends FormRequest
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
            'signature_data' => ['required', 'string', 'starts_with:data:image/png;base64,', 'max:600000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'signature_data.required' => 'يرجى رسم التوقيع أولاً.',
            'signature_data.starts_with' => 'صيغة التوقيع غير صحيحة.',
            'signature_data.max' => 'حجم التوقيع كبير جداً.',
        ];
    }
}
