<?php

namespace App\Http\Requests\Parent;

use Illuminate\Foundation\Http\FormRequest;

class StoreLeaveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isParent() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'leave_date' => ['required', 'date'],
            'pickup_time' => ['nullable', 'string', 'max:20'],
            'reason' => ['required', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_id.required' => 'يرجى اختيار الابن / الطالبة.',
            'leave_date.required' => 'تاريخ الاستئذان مطلوب.',
            'reason.required' => 'سبب الاستئذان مطلوب.',
        ];
    }
}
