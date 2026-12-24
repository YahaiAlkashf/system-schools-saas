<?php

namespace App\Http\Requests\Principal;

use App\Enums\RadioThemeCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRadioTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('title'))) {
            $this->merge(['title' => trim($this->input('title'))]);
        }
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'theme_category' => ['required', Rule::enum(RadioThemeCategory::class)],
            'segments' => ['required', 'array', 'min:1'],
            'segments.*.title' => ['required', 'string', 'max:120'],
            'segments.*.content' => ['required', 'string', 'max:2000'],
            'segments.*.student_name' => ['nullable', 'string', 'max:120'],
            'segments.*.duration_min' => ['nullable', 'integer', 'min:1', 'max:30'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'يرجى إدخال عنوان الإذاعة.',
            'segments.required' => 'يجب إضافة فقرة واحدة على الأقل.',
            'segments.*.title.required' => 'يرجى كتابة عنوان كل فقرة.',
            'segments.*.content.required' => 'يرجى كتابة نص كل فقرة.',
        ];
    }
}
