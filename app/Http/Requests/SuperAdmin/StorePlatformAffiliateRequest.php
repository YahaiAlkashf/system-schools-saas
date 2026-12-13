<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class StorePlatformAffiliateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:140'],
            'referral_code' => ['required', 'string', 'max:40', 'unique:platform_affiliates,referral_code'],
            'commission_pct' => ['required', 'numeric', 'min:1', 'max:50'],
        ];
    }
}
