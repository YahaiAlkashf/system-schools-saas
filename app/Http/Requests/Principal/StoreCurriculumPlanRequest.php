<?php

namespace App\Http\Requests\Principal;

use App\Enums\EducationTrackType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCurriculumPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'term' => ['required', 'string', 'max:30'],
            'education_track' => ['required', Rule::enum(EducationTrackType::class)],
            'stage' => ['required', 'string', 'max:60'],
            'grade_name' => ['required', 'string', 'max:80'],
            'subject_name' => ['required', 'string', 'max:120'],
            'teacher_name' => ['nullable', 'string', 'max:120'],
            'weeks' => ['required', 'array', 'min:1'],
            'weeks.*.week_no' => ['required', 'integer', 'min:1', 'max:40'],
            'weeks.*.topic' => ['required', 'string', 'max:200'],
            'weeks.*.objective' => ['nullable', 'string', 'max:300'],
            'weeks.*.completed' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
