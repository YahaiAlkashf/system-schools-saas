<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\CouponDiscountType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDiscountCouponRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'subscription_plan_id' => ['nullable', 'integer', 'exists:subscription_plans,id'],
            'code' => ['required', 'string', 'max:40', 'unique:discount_coupons,code'],
            'discount_type' => ['required', Rule::enum(CouponDiscountType::class)],
            'discount_value' => ['required', 'numeric', 'min:0.01'],
            'max_uses' => ['required', 'integer', 'min:1', 'max:100000'],
            'expires_at' => ['nullable', 'date'],
        ];
    }
}
