<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SubmitSelfUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:140'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:140'],
            'national_id' => ['nullable', 'string', 'max:30'],
            // Student fields
            'birth_date' => ['nullable', 'date'],
            'nationality' => ['nullable', 'string', 'max:80'],
            'grade' => ['nullable', 'string', 'max:80'],
            'classroom' => ['nullable', 'string', 'max:80'],
            'guardian_name' => ['nullable', 'string', 'max:140'],
            'guardian_relation' => ['nullable', 'string', 'max:60'],
            'parent_phone' => ['nullable', 'string', 'max:30'],
            'emergency_phone' => ['nullable', 'string', 'max:30'],
            'health_status' => ['nullable', 'string', 'max:120'],
            'chronic_diseases' => ['nullable', 'string', 'max:255'],
            'transport_type' => ['nullable', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:255'],
            // Staff fields
            'subject' => ['nullable', 'string', 'max:120'],
            'specialty' => ['nullable', 'string', 'max:140'],
            'qualification' => ['nullable', 'string', 'max:140'],
            'qualification_date' => ['nullable', 'string', 'max:40'],
            'professional_license' => ['nullable', 'string', 'max:100'],
            'job_number' => ['nullable', 'string', 'max:60'],
            'job_title' => ['nullable', 'string', 'max:120'],
            'rank_level' => ['nullable', 'string', 'max:80'],
            'current_work' => ['nullable', 'string', 'max:120'],
            'weekly_quota' => ['nullable', 'integer', 'min:0', 'max:40'],
            'hire_date' => ['nullable', 'string', 'max:40'],
            'vp_track' => ['nullable', 'string', 'max:80'],
            'assigned_grades' => ['nullable', 'string', 'max:200'],
            'department' => ['nullable', 'string', 'max:120'],
            'specialty_or_address' => ['nullable', 'string', 'max:200'],
            'parent_name' => ['nullable', 'string', 'max:140'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
