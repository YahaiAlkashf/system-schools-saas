<?php

namespace App\Http\Requests\Principal;

use App\Enums\DailyOpsStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDailyOperationLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'log_date' => ['required', 'date'],
            'stage_name' => ['required', 'string', 'max:80'],
            'present_count' => ['required', 'integer', 'min:0', 'max:10000'],
            'absent_count' => ['required', 'integer', 'min:0', 'max:10000'],
            'late_count' => ['required', 'integer', 'min:0', 'max:10000'],
            'discipline_incidents' => ['required', 'integer', 'min:0', 'max:1000'],
            'status' => ['required', Rule::enum(DailyOpsStatus::class)],
            'escalated_to_principal' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
