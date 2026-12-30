<?php

namespace App\Http\Requests\Awards;

use Illuminate\Foundation\Http\FormRequest;

class StoreAwardAppealRequest extends FormRequest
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
            'reason' => ['required', 'string', 'min:10', 'max:2000'],
        ];
    }
}
