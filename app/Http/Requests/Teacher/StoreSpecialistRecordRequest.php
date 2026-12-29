<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;

class StoreSpecialistRecordRequest extends FormRequest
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
            'record_title' => ['required', 'string', 'max:255'],
            'record_date' => ['nullable', 'date'],
            'summary' => ['required', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
