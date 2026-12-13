<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SubmitSelfUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:140'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:140'],
            'specialty_or_address' => ['nullable', 'string', 'max:200'],
            'parent_name' => ['nullable', 'string', 'max:140'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
