<?php

namespace App\Http\Requests\Principal;

use App\Enums\ImprovementActionStatus;
use App\Models\SchoolImprovementAction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateImprovementActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolImprovementAction|null $action */
        $action = $this->route('action');

        return $action !== null && $action->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'status' => ['sometimes', 'required', Rule::enum(ImprovementActionStatus::class)],
            'progress_pct' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'responsible_name' => ['nullable', 'string', 'max:120'],
            'due_date' => ['nullable', 'date'],
        ];
    }
}
