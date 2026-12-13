<?php

namespace App\Http\Requests\Principal;

use App\Enums\DutySlotType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveDailyDutyRequest extends FormRequest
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
        $schoolId = $this->user()?->school_id;

        return [
            'day_of_week' => ['required', 'integer', 'in:0,1,2,3,4'],
            'slot_type' => ['required', 'string', Rule::enum(DutySlotType::class)],
            'teacher_user_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'location' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'day_of_week.required' => 'يرجى تحديد اليوم الدراسي.',
            'slot_type.required' => 'يرجى اختيار فترة المناوبة.',
            'teacher_user_id.required' => 'يرجى اختيار المعلم المناوب.',
            'teacher_user_id.exists' => 'المعلم المختار غير موجود ضمن منسوبي المدرسة.',
        ];
    }
}
