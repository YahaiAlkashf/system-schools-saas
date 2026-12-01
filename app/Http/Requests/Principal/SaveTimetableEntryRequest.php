<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveTimetableEntryRequest extends FormRequest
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
            'classroom_id' => [
                'required',
                'integer',
                Rule::exists('school_classrooms', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'teacher_user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'day_of_week' => ['required', 'integer', 'between:0,4'],
            'period_number' => ['required', 'integer', 'between:1,8'],
            'subject' => ['required', 'string', 'max:120'],
            'room' => ['nullable', 'string', 'max:60'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'classroom_id.required' => 'يرجى تحديد الفصل الدراسي.',
            'classroom_id.exists' => 'الفصل المحدد لا يتبع لمدرستك.',
            'teacher_user_id.exists' => 'المعلم المحدد لا يتبع لمدرستك.',
            'subject.required' => 'يرجى كتابة اسم المادة الدراسية.',
        ];
    }
}
