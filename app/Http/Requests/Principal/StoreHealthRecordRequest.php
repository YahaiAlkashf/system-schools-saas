<?php

namespace App\Http\Requests\Principal;

use App\Enums\HealthConditionSeverity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreHealthRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'student_name' => ['required', 'string', 'max:140'],
            'classroom_name' => ['nullable', 'string', 'max:80'],
            'condition_name' => ['required', 'string', 'max:160'],
            'severity' => ['required', Rule::enum(HealthConditionSeverity::class)],
            'emergency_protocol' => ['nullable', 'string', 'max:1000'],
            'emergency_phone' => ['nullable', 'string', 'max:30'],
            'last_visit_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
