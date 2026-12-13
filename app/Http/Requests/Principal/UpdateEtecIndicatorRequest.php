<?php

namespace App\Http\Requests\Principal;

use App\Enums\EtecMaturityLevel;
use App\Models\SchoolEtecIndicator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEtecIndicatorRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolEtecIndicator|null $indicator */
        $indicator = $this->route('indicator');

        return $indicator !== null && $indicator->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1000'],
            'maturity_level' => ['sometimes', 'required', Rule::enum(EtecMaturityLevel::class)],
            'score_pct' => ['sometimes', 'required', 'integer', 'min:0', 'max:100'],
            'target_pct' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'owner_name' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
