<?php

namespace App\Http\Requests\Counselor;

use App\Models\StudentIntakeForm;
use Illuminate\Foundation\Http\FormRequest;

class ReviewIntakeFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $intake = $this->route('intakeForm');

        if (! $user || ! $user->isCounselor() || ! $intake instanceof StudentIntakeForm) {
            return false;
        }

        return $intake->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'action' => ['required', 'string', 'in:save_notes,approve'],
            'counselor_notes' => ['nullable', 'array'],
            'counselor_notes.risk_level' => ['nullable', 'string', 'in:normal,medium,high'],
            'counselor_notes.assessment' => ['nullable', 'string', 'max:2000'],
            'counselor_notes.intervention_plan' => ['nullable', 'string', 'max:2000'],
            'counselor_notes.confidential_notes' => ['nullable', 'string', 'max:2000'],
            'sync_to_student' => ['nullable', 'boolean'],
        ];
    }
}
