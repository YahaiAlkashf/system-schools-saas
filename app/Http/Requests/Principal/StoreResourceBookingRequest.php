<?php

namespace App\Http\Requests\Principal;

use App\Enums\ResourceBookingStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreResourceBookingRequest extends FormRequest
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
            'school_resource_id' => [
                'required',
                'integer',
                Rule::exists('school_resources', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'teacher_user_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'classroom_id' => [
                'nullable',
                'integer',
                Rule::exists('school_classrooms', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'booking_date' => ['required', 'date'],
            'period_number' => ['required', 'integer', 'min:1', 'max:7'],
            'subject' => ['required', 'string', 'max:120'],
            'lesson_topic' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'string', Rule::enum(ResourceBookingStatus::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'school_resource_id.required' => 'يرجى اختيار القاعة أو المعمل.',
            'teacher_user_id.required' => 'يرجى اختيار المعلم.',
            'booking_date.required' => 'يرجى تحديد تاريخ الحجز.',
            'period_number.required' => 'يرجى تحديد رقم الحصة.',
            'subject.required' => 'يرجى كتابة المادة الدراسية.',
        ];
    }
}
