<?php

namespace App\Http\Requests\Principal;

use App\Enums\EtecDomain;
use App\Enums\EtecMaturityLevel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEtecIndicatorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'domain' => ['required', Rule::enum(EtecDomain::class)],
            'code' => ['required', 'string', 'max:30'],
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1000'],
            'maturity_level' => ['required', Rule::enum(EtecMaturityLevel::class)],
            'score_pct' => ['required', 'integer', 'min:0', 'max:100'],
            'target_pct' => ['nullable', 'integer', 'min:1', 'max:100'],
            'owner_name' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
