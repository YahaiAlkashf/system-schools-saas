<?php

namespace App\Http\Requests\Principal;

use App\Enums\BloomLevel;
use App\Enums\QuestionDifficulty;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'subject_name' => ['required', 'string', 'max:120'],
            'grade_name' => ['required', 'string', 'max:80'],
            'unit_name' => ['nullable', 'string', 'max:140'],
            'bloom_level' => ['required', Rule::enum(BloomLevel::class)],
            'difficulty' => ['required', Rule::enum(QuestionDifficulty::class)],
            'question_text' => ['required', 'string', 'max:1500'],
            'options' => ['required', 'array', 'size:4'],
            'options.A' => ['required', 'string', 'max:400'],
            'options.B' => ['required', 'string', 'max:400'],
            'options.C' => ['required', 'string', 'max:400'],
            'options.D' => ['required', 'string', 'max:400'],
            'correct_option' => ['required', 'in:A,B,C,D'],
            'points' => ['nullable', 'integer', 'min:1', 'max:20'],
        ];
    }
}
