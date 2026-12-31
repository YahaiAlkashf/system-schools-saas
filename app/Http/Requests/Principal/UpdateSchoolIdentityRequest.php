<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSchoolIdentityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    /**
     * Principal can only update operational theme color (brand_color).
     * Core school identity fields (name, ministry_code, city, stage, sector, education_track, is_complex)
     * are read-only for principals and managed exclusively by SuperAdmin.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'brand_color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'brand_color.required' => 'يرجى اختيار لون الهوية للمدرسة.',
            'brand_color.regex' => 'صيغة اللون غير صحيحة.',
        ];
    }
}
