<?php

namespace App\Http\Requests\Principal;

use App\Enums\ComplianceCadence;
use App\Enums\ComplianceSlaStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateComplianceSlaRequest extends FormRequest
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
            'cadence' => ['required', 'string', Rule::in(array_column(ComplianceCadence::cases(), 'value'))],
            'sla_status' => ['required', 'string', Rule::in(array_column(ComplianceSlaStatus::cases(), 'value'))],
            'due_date' => ['nullable', 'date'],
            'visit_target_date' => ['nullable', 'date'],
        ];
    }
}
