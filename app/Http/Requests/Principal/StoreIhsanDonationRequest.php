<?php

namespace App\Http\Requests\Principal;

use App\Enums\IhsanPaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIhsanDonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'campaign_id' => [
                'required',
                'integer',
                Rule::exists('ihsan_campaigns', 'id')
                    ->where(fn ($q) => $q->where('school_id', $schoolId)->whereNull('deleted_at')),
            ],
            'student_id' => [
                'nullable',
                'integer',
                Rule::exists('students', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'donor_name' => ['nullable', 'required_without:student_id', 'string', 'max:255'],
            'classroom' => ['nullable', 'string', 'max:80'],
            'amount' => ['required', 'numeric', 'min:1', 'max:999999'],
            'payment_method' => ['required', 'string', Rule::enum(IhsanPaymentMethod::class)],
            'is_anonymous' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'campaign_id.required' => 'يرجى اختيار الحملة.',
            'campaign_id.exists' => 'الحملة غير موجودة أو لا تتبع لمدرستك.',
            'student_id.exists' => 'الطالب المحدد لا يتبع لمدرستك.',
            'donor_name.required_without' => 'يرجى اختيار طالب أو كتابة اسم المساهم.',
            'amount.required' => 'يرجى تحديد مبلغ المساهمة.',
            'amount.min' => 'مبلغ المساهمة يجب أن يكون 1 ريال على الأقل.',
        ];
    }
}
