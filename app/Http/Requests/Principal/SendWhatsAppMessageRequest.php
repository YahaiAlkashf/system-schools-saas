<?php

namespace App\Http\Requests\Principal;

use App\Enums\WhatsAppMessageType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SendWhatsAppMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'recipient_name' => ['nullable', 'string', 'max:140'],
            'recipient_phone' => ['required', 'string', 'max:30'],
            'message_type' => ['required', Rule::enum(WhatsAppMessageType::class)],
            'message_body' => ['required', 'string', 'max:2000'],
        ];
    }
}
