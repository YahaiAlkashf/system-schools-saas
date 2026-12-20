<?php

namespace App\Http\Requests\Public;

use App\Models\SchoolContract;
use Illuminate\Foundation\Http\FormRequest;

class SignSchoolContractRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $token = (string) $this->route('token');
        $isSchoolContract = SchoolContract::where('token', $token)->exists();

        return [
            'signature_data' => [
                $isSchoolContract ? 'required' : 'nullable',
                'string',
                'max:500000',
                'starts_with:data:image/',
            ],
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

