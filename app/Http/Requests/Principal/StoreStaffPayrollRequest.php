<?php

namespace App\Http\Requests\Principal;

use App\Enums\TeacherRank;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStaffPayrollRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'employee_name' => ['required', 'string', 'max:120'],
            'national_id' => ['nullable', 'string', 'max:30'],
            'rank' => ['required', Rule::enum(TeacherRank::class)],
            'step_level' => ['required', 'integer', 'min:1', 'max:6'],
            'basic_salary' => ['required', 'numeric', 'min:0'],
            'housing_allowance' => ['nullable', 'numeric', 'min:0'],
            'transport_allowance' => ['nullable', 'numeric', 'min:0'],
            'other_allowances' => ['nullable', 'numeric', 'min:0'],
            'gosi_deduction' => ['nullable', 'numeric', 'min:0'],
            'absence_deduction' => ['nullable', 'numeric', 'min:0'],
            'payroll_month' => ['required', 'string', 'max:10'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
