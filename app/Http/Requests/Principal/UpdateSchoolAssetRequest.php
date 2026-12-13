<?php

namespace App\Http\Requests\Principal;

use App\Enums\AssetCategory;
use App\Enums\AssetCondition;
use App\Models\SchoolAsset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $asset = $this->route('asset');

        if (! $user || ! $asset instanceof SchoolAsset) {
            return false;
        }

        return ($user->isPrincipal() || $user->isVicePrincipal() || $user->isAdminStaff())
            && $asset->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'name' => ['sometimes', 'string', 'min:2', 'max:255'],
            'category' => ['sometimes', 'string', Rule::enum(AssetCategory::class)],
            'serial_number' => ['nullable', 'string', 'max:120'],
            'condition' => ['sometimes', 'string', Rule::enum(AssetCondition::class)],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:100000'],
            'unit_value' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'location' => ['nullable', 'string', 'max:150'],
            'custodian_user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where(fn ($q) => $q->where('school_id', $schoolId)),
            ],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
