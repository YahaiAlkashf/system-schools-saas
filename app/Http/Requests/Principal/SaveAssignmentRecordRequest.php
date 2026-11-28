<?php

namespace App\Http\Requests\Principal;

use App\Enums\AssignmentStatus;
use App\Enums\AssignmentTemplateKey;
use App\Models\AssignmentRecord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveAssignmentRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->isPrincipal()) {
            return false;
        }

        /** @var AssignmentRecord|null $record */
        $record = $this->route('assignmentRecord');
        if ($record && $record->school_id !== $user->school_id) {
            return false;
        }

        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $schoolId = $this->user()->school_id;
        $isIssued = $this->input('status') === AssignmentStatus::ISSUED->value;

        return [
            'template_key' => ['required', 'string', Rule::enum(AssignmentTemplateKey::class)],
            'status' => ['nullable', 'string', Rule::enum(AssignmentStatus::class)],
            'assignee_user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('school_id', $schoolId),
            ],
            'assignee_name' => [$isIssued ? 'required' : 'nullable', 'string', 'max:255'],
            'national_id' => [$isIssued ? 'required' : 'nullable', 'string', 'max:20'],
            'issue_day' => ['nullable', 'string', 'max:50'],
            'issue_date' => ['nullable', 'string', 'max:50'],
            'academic_year' => ['nullable', 'string', 'max:50'],
            'duration' => ['nullable', 'string', 'max:100'],
            'region_name' => ['nullable', 'string', 'max:255'],
            'school_name' => ['nullable', 'string', 'max:255'],
            'principal_name' => ['nullable', 'string', 'max:255'],
            'payload' => ['nullable', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'template_key.required' => 'نوع نموذج التكليف مطلوب.',
            'template_key.Illuminate\Validation\Rules\Enum' => 'نوع نموذج التكليف المختار غير صالح.',
            'status.Illuminate\Validation\Rules\Enum' => 'حالة التكليف غير صالحة.',
            'assignee_name.required' => 'اسم المكلف مطلوب لاعتماد القرار.',
            'national_id.required' => 'رقم السجل المدني مطلوب لاعتماد القرار.',
            'assignee_user_id.exists' => 'الموظف المختار غير تابع لهذه المدرسة.',
        ];
    }
}
