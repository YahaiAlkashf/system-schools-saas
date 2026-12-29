<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use App\Enums\AwarenessCaseStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCaseRequest extends FormRequest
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
            'action_taken' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['required', Rule::enum(AwarenessCaseStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
