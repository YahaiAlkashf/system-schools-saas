<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class SimulateVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'visit_date' => ['nullable', 'date'],
            'boosts' => ['nullable', 'array'],
            'boosts.*' => ['integer', 'min:-50', 'max:50'],
        ];
    }
}
