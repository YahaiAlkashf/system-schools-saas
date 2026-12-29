<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use App\Enums\AwarenessCaseStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCaseRequest extends FormRequest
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
            'student_name' => ['required', 'string', 'max:160'],
            'grade' => ['nullable', 'string', 'max:80'],
            'action_taken' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::enum(AwarenessCaseStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
