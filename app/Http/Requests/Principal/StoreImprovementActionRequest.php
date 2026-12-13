<?php

namespace App\Http\Requests\Principal;

use App\Enums\EtecDomain;
use App\Enums\ImprovementActionStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreImprovementActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'indicator_id' => ['nullable', 'integer', 'exists:school_etec_indicators,id'],
            'domain' => ['required', Rule::enum(EtecDomain::class)],
            'action_title' => ['required', 'string', 'max:220'],
            'gap_description' => ['nullable', 'string', 'max:1000'],
            'responsible_name' => ['nullable', 'string', 'max:120'],
            'due_date' => ['nullable', 'date'],
            'status' => ['required', Rule::enum(ImprovementActionStatus::class)],
            'progress_pct' => ['nullable', 'integer', 'min:0', 'max:100'],
            'kpi_target' => ['nullable', 'string', 'max:160'],
        ];
    }
}
