<?php

namespace App\Http\Requests\Principal;

use App\Enums\BudgetCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveBudgetAllocationsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'academic_year' => ['required', 'string', 'max:20'],
            'allocations' => ['required', 'array', 'min:1'],
            'allocations.*.category' => ['required', 'string', Rule::enum(BudgetCategory::class)],
            'allocations.*.allocated_amount' => ['required', 'numeric', 'min:0', 'max:99999999'],
        ];
    }
}
