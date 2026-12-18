<?php

namespace App\Http\Requests\Principal;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateToolkitPermissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) ($this->user()?->isPrincipal() && $this->user()?->school_id);
    }

    public function rules(): array
    {
        $delegatableRoles = [
            UserRole::VICE_PRINCIPAL->value,
            UserRole::COUNSELOR->value,
            UserRole::TEACHER->value,
            UserRole::ADMIN_STAFF->value,
            UserRole::STUDENT->value,
        ];

        return [
            'is_enabled' => ['required', 'boolean'],
            'allowed_roles' => ['present', 'array'],
            'allowed_roles.*' => ['string', Rule::in($delegatableRoles)],
            'allowed_user_ids' => ['nullable', 'array'],
            'allowed_user_ids.*' => ['integer', 'exists:users,id'],
        ];
    }
}
