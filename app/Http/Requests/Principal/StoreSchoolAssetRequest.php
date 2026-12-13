<?php

namespace App\Http\Requests\Principal;

use App\Enums\AssetCategory;
use App\Enums\AssetCondition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user()?->isPrincipal() || $this->user()?->isVicePrincipal() || $this->user()?->isAdminStaff())
            && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'category' => ['required', 'string', Rule::enum(AssetCategory::class)],
            'serial_number' => ['nullable', 'string', 'max:120'],
            'condition' => ['required', 'string', Rule::enum(AssetCondition::class)],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'unit_value' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'location' => ['nullable', 'string', 'max:150'],
            'custodian_user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'acquired_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'يرجى كتابة اسم الأصل أو العهدة.',
            'category.required' => 'يرجى اختيار تصنيف الأصل.',
        ];
    }
}
