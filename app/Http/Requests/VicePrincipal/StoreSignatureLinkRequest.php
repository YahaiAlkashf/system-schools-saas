<?php

namespace App\Http\Requests\VicePrincipal;

use Illuminate\Foundation\Http\FormRequest;

class StoreSignatureLinkRequest extends FormRequest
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
            'signer_name' => ['required', 'string', 'max:120'],
            'signer_role' => ['nullable', 'string', 'max:120'],
            'valid_days' => ['nullable', 'integer', 'between:1,30'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'signer_name.required' => 'يرجى كتابة اسم الموقّع.',
            'valid_days.between' => 'مدة صلاحية الرابط من يوم إلى 30 يوماً.',
        ];
    }
}
