<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\BillingCycle;
use App\Enums\SchoolToolkitKey;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveDynamicPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        $validToolkits = array_map(fn (SchoolToolkitKey $k) => $k->value, SchoolToolkitKey::cases());

        return [
            'name' => ['required', 'string', 'max:160'],
            'billing_cycle' => ['required', Rule::enum(BillingCycle::class)],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'has_discount' => ['nullable', 'boolean'],
            'discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'price_after_discount' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'vat_enabled' => ['required', 'boolean'],
            'vat_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'max_students' => ['nullable', 'integer', 'min:1', 'max:1000000'],
            'ai_monthly_limit' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'allowed_toolkit_keys' => ['present', 'array'],
            'allowed_toolkit_keys.*' => ['string', Rule::in($validToolkits)],
            'custom_features' => ['nullable', 'array'],
            'custom_features.*' => ['string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],
            'is_public' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
        ];
    }
}
