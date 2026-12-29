<?php

namespace App\Http\Requests\Principal\IntellectualAwareness;

use Illuminate\Foundation\Http\FormRequest;

class DispatchBulletinRequest extends FormRequest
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
            'channel' => ['nullable', 'in:internal,whatsapp'],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }
}
