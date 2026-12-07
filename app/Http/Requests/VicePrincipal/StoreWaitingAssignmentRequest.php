<?php

namespace App\Http\Requests\VicePrincipal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWaitingAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isVicePrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'waiting_date' => ['required', 'date'],
            'day_of_week' => ['required', 'integer', 'between:0,4'],
            'period_number' => ['required', 'integer', 'between:1,8'],
            'classroom_id' => [
                'required',
                'integer',
                Rule::exists('school_classrooms', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'absent_teacher_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'substitute_teacher_id' => [
                'required',
                'integer',
                'different:absent_teacher_id',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'subject' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'substitute_teacher_id.different' => 'لا يمكن إسناد حصة الانتظار لنفس المعلم الغائب.',
            'substitute_teacher_id.required' => 'يرجى اختيار المعلم البديل (المنتظر).',
            'classroom_id.exists' => 'الفصل المحدد لا يتبع لمدرستك.',
            'absent_teacher_id.exists' => 'المعلم الغائب المحدد لا يتبع لمدرستك.',
            'substitute_teacher_id.exists' => 'المعلم البديل المحدد لا يتبع لمدرستك.',
        ];
    }
}
