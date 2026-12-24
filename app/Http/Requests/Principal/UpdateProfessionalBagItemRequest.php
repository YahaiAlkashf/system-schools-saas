<?php

namespace App\Http\Requests\Principal;

use App\Enums\ProfessionalBagSection;
use App\Models\SchoolProfessionalBagItem;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfessionalBagItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolProfessionalBagItem|null $item */
        $item = $this->route('item');

        return $item !== null && $item->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'section' => ['sometimes', 'required', Rule::enum(ProfessionalBagSection::class)],
            'target_person_name' => ['sometimes', 'nullable', 'string', 'max:160'],
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'status' => ['sometimes', 'nullable', 'string', 'max:40'],
            'due_date' => ['sometimes', 'nullable', 'date'],
            'completion_pct' => ['sometimes', 'required', 'integer', 'min:0', 'max:100'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1500'],
        ];
    }
}
