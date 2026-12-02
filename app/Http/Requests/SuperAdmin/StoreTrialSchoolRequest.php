<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrialSchoolRequest extends FormRequest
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
            'school_name' => ['required', 'string', 'max:150'],
            'stage' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'principal_name' => ['required', 'string', 'max:150'],
            'principal_email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'principal_password' => ['required', 'string', 'min:6', 'max:100'],
            'principal_phone' => ['nullable', 'string', 'max:30'],
            'trial_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'trial_ends_at' => ['nullable', 'date', 'after_or_equal:today'],
            'subscription_notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'school_name.required' => 'يرجى إدخال اسم المدرسة التجريبية.',
            'principal_name.required' => 'يرجى إدخال اسم مدير المدرسة.',
            'principal_email.required' => 'يرجى إدخال البريد الإلكتروني للمدير.',
            'principal_email.email' => 'صيغة البريد الإلكتروني غير صحيحة.',
            'principal_email.unique' => 'البريد الإلكتروني مستخدم مسبقاً في النظام.',
            'principal_password.required' => 'يرجى إدخال كلمة مرور للمدير.',
            'principal_password.min' => 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
            'trial_ends_at.after_or_equal' => 'تاريخ انتهاء التجربة يجب أن يكون اليوم أو تاريخاً لاحقاً.',
        ];
    }
}
