<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class StoreIrtiqaaCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'student_name' => ['required', 'string', 'max:180'],
            'classroom_name' => ['nullable', 'string', 'max:120'],
            'parent_phone' => ['nullable', 'string', 'max:30'],
            'period_label' => ['required', 'string', 'max:120'],
            'academic_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'behavior_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'attendance_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'strengths' => ['nullable', 'string', 'max:1500'],
            'improvement_areas' => ['nullable', 'string', 'max:1500'],
            'family_advice' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
