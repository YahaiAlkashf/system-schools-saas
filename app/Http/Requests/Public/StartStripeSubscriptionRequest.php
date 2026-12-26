<?php

namespace App\Http\Requests\Public;

use App\Enums\EducationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StartStripeSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user) {
            return false;
        }

        if ($user->school_id !== null && ! $user->isPrincipal()) {
            return false;
        }

        return true;
    }

    public function rules(): array
    {
        return [
            'school_name' => ['required', 'string', 'max:200'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
            'is_complex' => ['nullable', 'boolean'],
            'branches' => ['nullable', 'array'],
            'branches.*.name' => ['required_with:branches', 'string', 'max:255'],
            'branches.*.ministry_code' => ['nullable', 'string', 'max:40'],
            'education_type' => ['required', 'string', Rule::enum(EducationType::class)],
            'stage' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subscription_plan_id' => ['required', 'integer', 'exists:subscription_plans,id'],
            'coupon_code' => ['nullable', 'string', 'max:50'],
            'signature_data' => ['required', 'string', 'max:500000', 'starts_with:data:image/'],
        ];
    }

    public function messages(): array
    {
        return [
            'school_name.required' => 'يرجى إدخال اسم المدرسة.',
            'education_type.required' => 'يرجى اختيار نوع التعليم.',
            'stage.required' => 'يرجى اختيار المرحلة التعليمية.',
            'city.required' => 'يرجى إدخال المدينة أو المنطقة.',
            'subscription_plan_id.required' => 'يرجى اختيار باقة الاشتراك.',
            'signature_data.required' => 'يرجى رسم التوقيع الإلكتروني على العقد قبل الانتقال للدفع.',
            'signature_data.starts_with' => 'صيغة التوقيع غير صالحة.',
        ];
    }
}
