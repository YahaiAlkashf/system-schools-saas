<?php

namespace App\Http\Requests\VicePrincipal;

use App\Enums\DocumentationChannel;
use App\Enums\FormConfidentiality;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use App\Models\SchoolFormRecord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveFormRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        if (! $this->user()?->isVicePrincipal() || $this->user()?->school_id === null) {
            return false;
        }

        $record = $this->route('schoolFormRecord');

        if ($record instanceof SchoolFormRecord) {
            return $record->school_id === $this->user()->school_id;
        }

        return true;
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
            // الوكيل يحفظ مسودة أو قيد التنفيذ فقط، ورفع النموذج للاعتماد يأتي في مرحلة الاعتماد.
            'status' => ['nullable', 'string', Rule::in([
                SchoolFormStatus::DRAFT->value,
                SchoolFormStatus::IN_PROGRESS->value,
            ])],
            'academic_year' => ['nullable', 'string', 'max:40'],
            'semester' => ['nullable', 'string', 'max:60'],
            'record_date' => ['nullable', 'string', 'max:40'],
            'subject_name' => ['nullable', 'string', 'max:255'],
            'confidentiality_level' => ['nullable', 'string', Rule::enum(FormConfidentiality::class)],
            'priority' => ['nullable', 'string', Rule::in(['normal', 'high', 'urgent'])],
            'due_date' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:60'],
            'documentation_channel' => ['nullable', 'string', Rule::enum(DocumentationChannel::class)],
            'impact_indicator' => ['nullable', 'string', 'max:40'],
            'form_scope' => ['nullable', 'string', 'max:60'],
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
            'status.in' => 'يمكن للوكيل حفظ السجل كمسودة أو قيد التنفيذ فقط.',
            'confidentiality_level.Illuminate\Validation\Rules\Enum' => 'مستوى السرية يجب أن يكون سري أو غير سري.',
            'documentation_channel.Illuminate\Validation\Rules\Enum' => 'قناة التوثيق غير صالحة.',
            'priority.in' => 'درجة الأولوية غير صالحة.',
        ];
    }
}
