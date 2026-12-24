<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolSubjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'code' => is_string($this->input('code')) && trim($this->input('code')) !== ''
                ? trim($this->input('code'))
                : null,
            'stage' => is_string($this->input('stage')) && trim($this->input('stage')) !== ''
                ? trim($this->input('stage'))
                : null,
        ]);
    }

    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('school_subjects', 'name')->where('school_id', $schoolId),
            ],
            'code' => ['nullable', 'string', 'max:40'],
            'stage' => ['nullable', 'string', 'max:80'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'يرجى إدخال اسم المادة المقررة.',
            'name.unique' => 'هذه المادة مضافة مسبقاً في قائمة مواد المدرسة.',
        ];
    }
}
