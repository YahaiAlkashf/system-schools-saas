<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class SubmitFormSignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'statement_text' => ['required', 'string', 'max:2000'],
            'signature_data' => ['required', 'string'],
        ];
    }
}
