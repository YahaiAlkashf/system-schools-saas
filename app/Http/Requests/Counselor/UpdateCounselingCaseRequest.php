<?php

namespace App\Http\Requests\Counselor;

use App\Models\CounselingCase;
use Illuminate\Foundation\Http\FormRequest;

class UpdateCounselingCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $case = $this->route('counselingCase');

        if (! $user || ! $user->isCounselor() || ! $case instanceof CounselingCase) {
            return false;
        }

        return $case->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category' => ['sometimes', 'string', 'in:psychological,behavioral,health,family,economic,academic'],
            'severity' => ['sometimes', 'string', 'in:low,medium,high'],
            'status' => ['sometimes', 'string', 'in:open,in_progress,closed'],
            'referral_source' => ['nullable', 'string', 'max:100'],
            'summary' => ['sometimes', 'string', 'min:5', 'max:4000'],
            'intervention_plan' => ['nullable', 'string', 'max:4000'],
            'outcome_notes' => ['nullable', 'string', 'max:4000'],
        ];
    }
}
