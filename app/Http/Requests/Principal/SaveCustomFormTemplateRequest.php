<?php

namespace App\Http\Requests\Principal;

use App\Enums\SchoolFormDepartment;
use App\Models\CustomFormTemplate;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCustomFormTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        $template = $this->route('customFormTemplate');

        if ($template instanceof CustomFormTemplate) {
            return $template->school_id === $this->user()?->school_id;
        }

        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'department' => ['required', 'string', Rule::enum(SchoolFormDepartment::class)],
            'section' => ['required', 'string', 'max:80'],
            'icon' => ['nullable', 'string', 'max:50'],
            'is_confidential' => ['boolean'],
            'show_seal' => ['boolean'],
            'is_active' => ['boolean'],
            'schema_json' => ['required', 'array'],
            'schema_json.sections' => ['required', 'array', 'min:1'],
            'schema_json.sections.*.id' => ['required', 'string', 'max:80'],
            'schema_json.sections.*.type' => ['required', 'string', Rule::in(['fields', 'textarea', 'checkboxes', 'table'])],
            'schema_json.sections.*.title' => ['nullable', 'string', 'max:255'],
            'schema_json.signatures' => ['nullable', 'array'],
            'schema_json.signatures.*.key' => ['required_with:schema_json.signatures', 'string', 'max:60'],
            'schema_json.signatures.*.role' => ['required_with:schema_json.signatures', 'string', 'max:120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'يرجى كتابة عنوان المسودة المخصصة.',
            'department.required' => 'يرجى اختيار القسم المناسب للمسودة.',
            'section.required' => 'يرجى اختيار التصنيف الفرعي للمسودة.',
            'schema_json.sections.required' => 'يجب إضافة قسم واحد على الأقل داخل المسودة.',
            'schema_json.sections.min' => 'يجب إضافة قسم واحد على الأقل داخل المسودة.',
        ];
    }
}
