<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class SaveOwnerSignatureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'signature_data' => ['required', 'string', 'max:500000', 'starts_with:data:image/'],
        ];
    }

    public function messages(): array
    {
        return [
            'signature_data.required' => 'يرجى رسم التوقيع قبل الحفظ.',
            'signature_data.starts_with' => 'صيغة التوقيع غير صالحة.',
        ];
    }
}
