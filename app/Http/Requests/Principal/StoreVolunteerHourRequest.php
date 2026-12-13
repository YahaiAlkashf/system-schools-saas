<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class StoreVolunteerHourRequest extends FormRequest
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
            'activity_title' => ['required', 'string', 'max:200'],
            'organization_name' => ['nullable', 'string', 'max:140'],
            'hours' => ['required', 'integer', 'min:1', 'max:100'],
            'activity_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
