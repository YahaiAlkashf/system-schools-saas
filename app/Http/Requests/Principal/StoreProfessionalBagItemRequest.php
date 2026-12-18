<?php

namespace App\Http\Requests\Principal;

use App\Enums\ProfessionalBagSection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProfessionalBagItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'section' => ['required', Rule::enum(ProfessionalBagSection::class)],
            'target_person_name' => ['nullable', 'string', 'max:160'],
            'title' => ['required', 'string', 'max:200'],
            'status' => ['nullable', 'string', 'max:40'],
            'due_date' => ['nullable', 'date'],
            'completion_pct' => ['required', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
