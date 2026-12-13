<?php

namespace App\Http\Requests\Principal;

use App\Enums\StaffLeaveStatus;
use App\Models\SchoolStaffLeave;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStaffLeaveRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolStaffLeave|null $leave */
        $leave = $this->route('leave');

        return $leave !== null && $leave->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'status' => ['sometimes', 'required', Rule::enum(StaffLeaveStatus::class)],
            'deduction_amount' => ['sometimes', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
