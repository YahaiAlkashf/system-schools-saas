<?php

namespace App\Http\Requests\VicePrincipal;

use App\Enums\TeacherAttendanceType;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTeacherAbsenceRequest extends FormRequest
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
            'teacher_user_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')
                    ->where(fn ($q) => $q->where('school_id', $schoolId)->where('role', UserRole::TEACHER->value)),
            ],
            'absence_date' => ['required', 'date'],
            'type' => ['required', Rule::in(array_column(TeacherAttendanceType::cases(), 'value'))],
            'period_number' => ['nullable', 'integer', 'between:1,8'],
            'reason' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'teacher_user_id.required' => 'يرجى اختيار المعلم.',
            'teacher_user_id.exists' => 'المعلم المحدد لا يتبع لمدرستك.',
            'absence_date.required' => 'يرجى تحديد تاريخ الغياب أو التأخر.',
            'type.required' => 'يرجى تحديد نوع التسجيل: غياب أم تأخر.',
            'type.in' => 'نوع التسجيل المحدد غير صحيح.',
        ];
    }
}
