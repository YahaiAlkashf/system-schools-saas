<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SignSchoolContractRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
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
            'signature_data.required' => 'يرجى رسم التوقيع الإلكتروني قبل الاعتماد.',
            'signature_data.starts_with' => 'صيغة التوقيع غير صالحة.',
        ];
    }
}

