<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use Illuminate\Foundation\Http\FormRequest;

class StoreScenarioRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'stage' => ['required', 'string', 'max:40'],
            'question' => ['required', 'string', 'max:1500'],
            'takeaway' => ['required', 'string', 'max:1500'],
        ];
    }
}
