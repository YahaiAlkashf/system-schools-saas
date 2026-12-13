<?php

namespace App\Http\Requests\Principal;

use App\Enums\EducationTrackType;
use App\Enums\SchoolSector;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolIdentityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'education_track' => ['required', Rule::enum(EducationTrackType::class)],
            'sector' => ['required', Rule::enum(SchoolSector::class)],
            'brand_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
        ];
    }
}
