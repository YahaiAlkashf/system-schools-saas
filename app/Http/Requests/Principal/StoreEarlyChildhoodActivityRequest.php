<?php

namespace App\Http\Requests\Principal;

use App\Enums\EarlyChildhoodDomain;
use App\Enums\EarlyChildhoodMastery;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEarlyChildhoodActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'child_name' => ['nullable', 'string', 'max:180'],
            'age_group' => ['required', 'string', 'max:40'],
            'domain' => ['required', Rule::enum(EarlyChildhoodDomain::class)],
            'activity_title' => ['required', 'string', 'max:200'],
            'mastery_level' => ['required', Rule::enum(EarlyChildhoodMastery::class)],
            'sensory_tools' => ['nullable', 'string', 'max:1000'],
            'teacher_notes' => ['nullable', 'string', 'max:1500'],
            'activity_date' => ['required', 'date'],
        ];
    }
}
