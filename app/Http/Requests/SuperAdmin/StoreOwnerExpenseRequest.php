<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\OwnerExpenseCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOwnerExpenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', Rule::enum(OwnerExpenseCategory::class)],
            'amount' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'billing_cycle' => ['required', 'string', 'max:30'],
            'expense_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
