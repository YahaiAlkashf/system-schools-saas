<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use Illuminate\Foundation\Http\FormRequest;

class LogCrisisActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'template_code' => ['required', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['required', 'string', 'max:2000'],
        ];
    }
}
