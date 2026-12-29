<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use App\Enums\AwarenessTargetGroup;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSurveyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'month_number' => ['required', 'integer', 'min:1', 'max:12'],
            'month_label' => ['required', 'string', 'max:60'],
            'target_group' => ['required', Rule::enum(AwarenessTargetGroup::class)],
            'responses_count' => ['required', 'integer', 'min:0', 'max:100000'],
            'satisfaction_pct' => ['required', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
