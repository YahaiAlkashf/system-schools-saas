<?php

namespace App\Http\Requests\VicePrincipal;

use Illuminate\Foundation\Http\FormRequest;

class SubmitFormRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isVicePrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // توقيع مرسوم لهذه المعاملة، وإن غاب يُستخدم التوقيع المحفوظ في الإعدادات.
            'signature_data' => ['nullable', 'string', 'starts_with:data:image/png;base64,', 'max:600000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'signature_data.starts_with' => 'صيغة التوقيع غير صحيحة.',
            'signature_data.max' => 'حجم التوقيع كبير جداً.',
        ];
    }
}
