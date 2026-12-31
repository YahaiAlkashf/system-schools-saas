<?php

namespace App\Http\Requests\Principal;

use App\Enums\ClassroomVisitStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateClassroomVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() || $this->user()?->isVicePrincipal();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(array_column(ClassroomVisitStatus::cases(), 'value'))],
            'rating_score' => ['nullable', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
