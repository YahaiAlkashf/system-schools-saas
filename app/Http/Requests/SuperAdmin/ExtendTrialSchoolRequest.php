<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class ExtendTrialSchoolRequest extends FormRequest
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
            'extend_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'trial_ends_at' => ['nullable', 'date', 'after_or_equal:today'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'extend_days.integer' => 'عدد أيام التمديد يجب أن يكون رقماً صحيحاً.',
            'trial_ends_at.after_or_equal' => 'تاريخ الانتهاء الجديد يجب أن يكون اليوم أو تاريخاً لاحقاً.',
        ];
    }
}
