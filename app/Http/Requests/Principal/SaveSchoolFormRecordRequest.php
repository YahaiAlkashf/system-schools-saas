<?php

namespace App\Http\Requests\Principal;

use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Models\SchoolFormRecord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveSchoolFormRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        $record = $this->route('schoolFormRecord');

        if ($record instanceof SchoolFormRecord) {
            return $record->school_id === $this->user()?->school_id;
        }

        return $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()?->school_id;

        return [
            'form_key' => [
                'nullable',
                'required_without:custom_template_id',
                'string',
                Rule::enum(SchoolFormKey::class),
            ],
            'custom_template_id' => [
                'nullable',
                'required_without:form_key',
                'integer',
                Rule::exists('custom_form_templates', 'id')
                    ->where(fn ($query) => $query->where('school_id', $schoolId)->whereNull('deleted_at')),
            ],
            'title' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'string', Rule::enum(SchoolFormStatus::class)],
            'academic_year' => ['nullable', 'string', 'max:40'],
            'semester' => ['nullable', 'string', 'max:60'],
            'record_date' => ['nullable', 'string', 'max:40'],
            'subject_name' => ['nullable', 'string', 'max:255'],
            'header_meta' => ['nullable', 'array'],
            'payload' => ['nullable', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'form_key.required_without' => 'يرجى اختيار النموذج المطلوب.',
            'custom_template_id.required_without' => 'يرجى اختيار النموذج أو المسودة المخصصة المطلوبة.',
            'custom_template_id.exists' => 'المسودة المخصصة غير موجودة أو لا تتبع لمدرستك.',
            'form_key.Illuminate\Validation\Rules\Enum' => 'مفتاح النموذج غير صالح.',
            'status.Illuminate\Validation\Rules\Enum' => 'حالة السجل غير صالحة.',
            'title.max' => 'عنوان السجل يجب ألا يتجاوز 255 حرفاً.',
            'subject_name.max' => 'الاسم / الموضوع يجب ألا يتجاوز 255 حرفاً.',
        ];
    }
}
