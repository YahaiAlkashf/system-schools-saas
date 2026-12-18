<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\EducationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreviewSchoolContractRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isSuperAdmin();
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'education_type' => ['required', Rule::enum(EducationType::class)],
            'stage' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'principal_name' => ['nullable', 'string', 'max:160'],
            'principal_email' => ['nullable', 'string', 'max:180'],
            'subscription_plan_id' => ['required', 'integer', 'exists:subscription_plans,id'],
        ];
    }
}
