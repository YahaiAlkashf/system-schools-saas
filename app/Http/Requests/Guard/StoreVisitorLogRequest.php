<?php

namespace App\Http\Requests\Guard;

use Illuminate\Foundation\Http\FormRequest;

class StoreVisitorLogRequest extends FormRequest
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
            'visitor_name' => ['required', 'string', 'max:160'],
            'national_id' => ['nullable', 'string', 'max:30'],
            'phone' => ['nullable', 'string', 'max:30'],
            'visitor_type' => ['required', 'string', 'max:60'],
            'purpose' => ['required', 'string', 'max:255'],
            'host_person' => ['nullable', 'string', 'max:160'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
