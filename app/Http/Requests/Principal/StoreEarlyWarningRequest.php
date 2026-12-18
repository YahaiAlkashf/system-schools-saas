<?php

namespace App\Http\Requests\Principal;

use App\Enums\WarningAlertStatus;
use App\Enums\WarningCategory;
use App\Enums\WarningRiskLevel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEarlyWarningRequest extends FormRequest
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
            'parent_phone' => ['nullable', 'string', 'max:30'],
            'category' => ['required', Rule::enum(WarningCategory::class)],
            'risk_level' => ['required', Rule::enum(WarningRiskLevel::class)],
            'status' => ['nullable', Rule::enum(WarningAlertStatus::class)],
            'indicator_details' => ['required', 'string', 'max:1500'],
            'intervention_plan' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
