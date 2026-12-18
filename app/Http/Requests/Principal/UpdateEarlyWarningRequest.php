<?php

namespace App\Http\Requests\Principal;

use App\Enums\WarningAlertStatus;
use App\Enums\WarningRiskLevel;
use App\Models\SchoolEarlyWarning;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEarlyWarningRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolEarlyWarning|null $warning */
        $warning = $this->route('warning');

        return $warning !== null && $warning->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'risk_level' => ['sometimes', 'required', Rule::enum(WarningRiskLevel::class)],
            'status' => ['sometimes', 'required', Rule::enum(WarningAlertStatus::class)],
            'intervention_plan' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
