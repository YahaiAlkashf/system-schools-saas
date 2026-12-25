<?php

namespace App\Http\Requests\SuperAdmin;

use App\Enums\EducationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        $schoolId = $this->route('school')?->id ?? $this->route('school');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('schools', 'name')->ignore($schoolId),
            ],
            'is_active' => ['nullable', 'boolean'],
            'ministry_code' => ['nullable', 'string', 'max:40'],
            'is_complex' => ['nullable', 'boolean'],
            'branches' => ['nullable', 'array'],
            'branches.*.id' => ['nullable', 'integer'],
            'branches.*.name' => ['required_with:branches', 'string', 'max:255'],
            'branches.*.ministry_code' => ['nullable', 'string', 'max:40'],
            'education_type' => ['sometimes', 'required', Rule::enum(EducationType::class)],
            'stage' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم المدرسة مطلوب.',
            'name.unique' => 'اسم المدرسة مسجل لمدرسة أخرى.',
            'name.max' => 'اسم المدرسة يجب ألا يتجاوز 255 حرفاً.',
        ];
    }
}
