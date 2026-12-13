<?php

namespace App\Http\Requests\Principal;

use App\Enums\AiToolType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenerateAiContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'tool_type' => ['required', Rule::enum(AiToolType::class)],
            'title' => ['required', 'string', 'max:200'],
            'details' => ['required', 'string', 'max:2500'],
        ];
    }
}
