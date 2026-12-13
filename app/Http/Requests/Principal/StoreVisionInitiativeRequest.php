<?php

namespace App\Http\Requests\Principal;

use App\Enums\InitiativeStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVisionInitiativeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'pillar' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:200'],
            'owner_name' => ['nullable', 'string', 'max:120'],
            'progress_pct' => ['nullable', 'integer', 'min:0', 'max:100'],
            'status' => ['required', Rule::enum(InitiativeStatus::class)],
            'description' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
