<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class StoreDirectorateMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'directorate_name' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:200'],
            'message_body' => ['required', 'string', 'max:4000'],
        ];
    }
}
