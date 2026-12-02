<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDefaultSubscriptionPriceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'default_annual_price' => ['required', 'numeric', 'min:0', 'max:999999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'default_annual_price.required' => 'يرجى إدخال السعر الافتراضي للاشتراك السنوي.',
            'default_annual_price.numeric' => 'يجب أن يكون السعر رقماً صحيحاً.',
            'default_annual_price.min' => 'لا يمكن أن يكون السعر أقل من صفر.',
        ];
    }
}
