<?php

namespace App\Http\Requests\Principal;

use App\Enums\TimetableSeason;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveBellScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user()?->isPrincipal() || $this->user()?->isVicePrincipal())
            && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'season' => ['required', 'string', Rule::enum(TimetableSeason::class)],
            'assembly_time' => ['required', 'date_format:H:i'],
            'first_period_time' => ['required', 'date_format:H:i'],
            'period_minutes' => ['required', 'integer', 'min:25', 'max:90'],
            'break_after_period' => ['required', 'integer', 'min:1', 'max:6'],
            'break_minutes' => ['required', 'integer', 'min:0', 'max:60'],
            'periods_per_day' => ['required', 'integer', 'min:4', 'max:8'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'season.required' => 'يرجى اختيار نوع الدوام (صيفي أو شتوي).',
            'assembly_time.date_format' => 'صيغة وقت الاصطفاف غير صحيحة (HH:MM).',
            'first_period_time.date_format' => 'صيغة وقت بداية الحصة الأولى غير صحيحة (HH:MM).',
        ];
    }
}
