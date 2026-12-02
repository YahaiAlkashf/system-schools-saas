<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSchoolSubscriptionRequest extends FormRequest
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
            'subscription_price' => ['nullable', 'numeric', 'min:0', 'max:999999'],
            'subscription_starts_at' => ['nullable', 'date'],
            'subscription_ends_at' => ['nullable', 'date', 'after_or_equal:subscription_starts_at'],
            'is_active' => ['required', 'boolean'],
            'subscription_notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'subscription_price.numeric' => 'يجب أن يكون السعر رقماً صحيحاً.',
            'subscription_ends_at.after_or_equal' => 'تاريخ نهاية الاشتراك يجب أن يكون بعد أو يساوي تاريخ البداية.',
            'is_active.required' => 'يرجى تحديد حالة الاشتراك.',
        ];
    }
}
