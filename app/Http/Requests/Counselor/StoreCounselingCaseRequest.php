<?php

namespace App\Http\Requests\Counselor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCounselingCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isCounselor() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'student_id' => [
                'nullable',
                'integer',
                Rule::exists('students', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'student_name' => ['nullable', 'required_without:student_id', 'string', 'max:255'],
            'grade' => ['nullable', 'string', 'max:100'],
            'classroom' => ['nullable', 'string', 'max:100'],
            'category' => ['required', 'string', 'in:psychological,behavioral,health,family,economic,academic'],
            'severity' => ['required', 'string', 'in:low,medium,high'],
            'referral_source' => ['nullable', 'string', 'max:100'],
            'summary' => ['required', 'string', 'min:5', 'max:4000'],
            'intervention_plan' => ['nullable', 'string', 'max:4000'],
            'opened_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_name.required_without' => 'يرجى اختيار طالب أو كتابة اسم الطالب.',
            'category.required' => 'يرجى تحديد تصنيف الحالة.',
            'summary.required' => 'يرجى كتابة ملخص ووصف الحالة.',
        ];
    }
}
