<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class CreateFormSignLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'form_record_id' => ['nullable', 'integer', 'exists:school_form_records,id'],
            'title' => ['required', 'string', 'max:200'],
            'recipient_name' => ['required', 'string', 'max:140'],
            'recipient_phone' => ['required', 'string', 'max:30'],
            'document_summary' => ['nullable', 'string', 'max:2000'],
            'send_whatsapp' => ['nullable', 'boolean'],
        ];
    }
}
