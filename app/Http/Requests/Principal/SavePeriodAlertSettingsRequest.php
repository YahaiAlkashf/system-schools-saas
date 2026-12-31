<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class SavePeriodAlertSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() || $this->user()?->isVicePrincipal();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'whatsapp_period_alerts_enabled' => ['required', 'boolean'],
            'whatsapp_alert_minutes_before' => ['required', 'integer', 'min:1', 'max:60'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'whatsapp_alert_minutes_before.required' => 'يرجى إدخال عدد الدقائق قبل بداية الحصة.',
            'whatsapp_alert_minutes_before.integer' => 'عدد الدقائق يجب أن يكون رقماً صحيحاً.',
            'whatsapp_alert_minutes_before.min' => 'أقل مدة للتنبيه هي دقيقة واحدة.',
            'whatsapp_alert_minutes_before.max' => 'أقصى مدة للتنبيه هي 60 دقيقة.',
        ];
    }
}
