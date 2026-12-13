<?php

namespace App\Http\Requests\Principal;

use App\Enums\StaffLeaveStatus;
use App\Enums\StaffLeaveType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStaffLeaveRequest extends FormRequest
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
            'leave_type' => ['required', Rule::enum(StaffLeaveType::class)],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'days_count' => ['nullable', 'integer', 'min:1', 'max:365'],
            'status' => ['required', Rule::enum(StaffLeaveStatus::class)],
            'deduction_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
