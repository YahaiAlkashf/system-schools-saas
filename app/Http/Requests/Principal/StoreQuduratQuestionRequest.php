<?php

namespace App\Http\Requests\Principal;

use App\Enums\QuduratDifficulty;
use App\Enums\QuduratTrack;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuduratQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'track' => ['required', Rule::enum(QuduratTrack::class)],
            'difficulty' => ['required', Rule::enum(QuduratDifficulty::class)],
            'question_text' => ['required', 'string', 'max:2000'],
            'options' => ['required', 'array', 'size:4'],
            'options.*' => ['required', 'string', 'max:400'],
            'correct_index' => ['required', 'integer', 'min:0', 'max:3'],
            'explanation' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
