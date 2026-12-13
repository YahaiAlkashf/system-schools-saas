<?php

namespace App\Http\Requests\Principal;

use App\Enums\EducationTrackType;
use App\Models\SchoolCurriculumPlan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCurriculumPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolCurriculumPlan|null $plan */
        $plan = $this->route('plan');

        return $plan !== null && $plan->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'term' => ['sometimes', 'required', 'string', 'max:30'],
            'education_track' => ['sometimes', 'required', Rule::enum(EducationTrackType::class)],
            'stage' => ['sometimes', 'required', 'string', 'max:60'],
            'grade_name' => ['sometimes', 'required', 'string', 'max:80'],
            'subject_name' => ['sometimes', 'required', 'string', 'max:120'],
            'teacher_name' => ['nullable', 'string', 'max:120'],
            'weeks' => ['sometimes', 'array', 'min:1'],
            'weeks.*.week_no' => ['required_with:weeks', 'integer', 'min:1', 'max:40'],
            'weeks.*.topic' => ['required_with:weeks', 'string', 'max:200'],
            'weeks.*.objective' => ['nullable', 'string', 'max:300'],
            'weeks.*.completed' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
