<?php

namespace App\Http\Requests\Principal;

use App\Enums\BudgetCategory;
use App\Enums\FinancialTransactionType;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFinancialTransactionRequest extends FormRequest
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
            'academic_year' => ['nullable', 'string', 'max:20'],
            'type' => ['required', 'string', Rule::enum(FinancialTransactionType::class)],
            'budget_category' => ['nullable', 'string', Rule::enum(BudgetCategory::class)],
            'payment_method' => ['required', 'string', Rule::enum(PaymentMethod::class)],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999'],
            'party_name' => ['nullable', 'string', 'max:180'],
            'reference_no' => ['nullable', 'string', 'max:80'],
            'description' => ['required', 'string', 'min:3', 'max:255'],
            'transaction_date' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'amount.required' => 'يرجى إدخال المبلغ بالريال.',
            'amount.min' => 'يجب أن يكون المبلغ أكبر من صفر.',
            'description.required' => 'يرجى كتابة بيان الحركة المالية.',
            'transaction_date.required' => 'يرجى تحديد تاريخ السند.',
        ];
    }
}
