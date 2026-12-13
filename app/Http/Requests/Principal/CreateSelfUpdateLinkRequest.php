<?php

namespace App\Http\Requests\Principal;

use App\Enums\SelfUpdateTargetType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateSelfUpdateLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'target_type' => ['required', Rule::enum(SelfUpdateTargetType::class)],
            'target_id' => ['nullable', 'integer'],
            'target_name' => ['required', 'string', 'max:140'],
            'target_phone' => ['required', 'string', 'max:30'],
            'send_whatsapp' => ['nullable', 'boolean'],
        ];
    }
}
