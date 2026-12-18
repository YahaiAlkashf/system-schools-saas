<?php

namespace App\Http\Requests\Principal;

use App\Enums\SpecializedLabTrack;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSpecializedLabModuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'track' => ['required', Rule::enum(SpecializedLabTrack::class)],
            'title' => ['required', 'string', 'max:200'],
            'level_badge' => ['nullable', 'string', 'max:60'],
            'target_grade' => ['nullable', 'string', 'max:100'],
            'objective' => ['required', 'string', 'max:2000'],
            'procedure_steps' => ['nullable', 'string', 'max:3000'],
            'resource_link' => ['nullable', 'url', 'max:500'],
        ];
    }
}
