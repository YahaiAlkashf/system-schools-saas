<?php

namespace App\Http\Requests\Principal;

use App\Enums\LabResourceType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolResourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->input('name')) ? trim($this->input('name')) : $this->input('name'),
            'location' => is_string($this->input('location')) && trim($this->input('location')) !== ''
                ? trim($this->input('location'))
                : null,
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:140'],
            'type' => ['required', Rule::enum(LabResourceType::class)],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:500'],
            'location' => ['nullable', 'string', 'max:140'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'يرجى إدخال اسم المعمل أو القاعة.',
            'type.required' => 'يرجى اختيار نوع المرفق.',
        ];
    }
}
