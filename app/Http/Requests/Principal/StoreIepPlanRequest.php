<?php

namespace App\Http\Requests\Principal;

use App\Enums\IepPlanStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIepPlanRequest extends FormRequest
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
            'support_category' => ['required', 'string', 'max:140'],
            'individual_goals' => ['required', 'string', 'max:2000'],
            'accommodations' => ['nullable', 'string', 'max:1000'],
            'specialist_name' => ['nullable', 'string', 'max:120'],
            'progress_pct' => ['nullable', 'integer', 'min:0', 'max:100'],
            'status' => ['required', Rule::enum(IepPlanStatus::class)],
        ];
    }
}
