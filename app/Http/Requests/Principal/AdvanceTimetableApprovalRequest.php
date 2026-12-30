<?php

namespace App\Http\Requests\Principal;

use App\Enums\TimetableApprovalStep;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdvanceTimetableApprovalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'term' => ['nullable', 'string', 'max:20'],
            'target_step' => ['nullable', 'string', Rule::in(array_column(TimetableApprovalStep::cases(), 'value'))],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
