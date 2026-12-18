<?php

namespace App\Http\Requests\SuperAdmin;

use Illuminate\Foundation\Http\FormRequest;

class StoreElectronicContractRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'school_id' => ['nullable', 'integer', 'exists:schools,id'],
            'school_name' => ['required', 'string', 'max:180'],
            'principal_name' => ['required', 'string', 'max:160'],
            'total_value' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'addons_summary' => ['nullable', 'string', 'max:255'],
            'contract_terms' => ['required', 'string', 'max:5000'],
        ];
    }
}
