<?php

namespace App\Http\Requests\Principal;

use App\Enums\CommitteeStatus;
use App\Enums\CommitteeTemplateKey;
use App\Models\CommitteeRecord;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCommitteeRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->isPrincipal()) {
            return false;
        }

        /** @var CommitteeRecord|null $record */
        $record = $this->route('committeeRecord');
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
        return [
            'template_key' => ['required', 'string', Rule::enum(CommitteeTemplateKey::class)],
            'title' => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:30'],
            'status' => ['nullable', 'string', Rule::enum(CommitteeStatus::class)],
            'school_name' => ['nullable', 'string', 'max:255'],
            'region_name' => ['nullable', 'string', 'max:255'],
            'principal_name' => ['nullable', 'string', 'max:255'],
            'members' => ['nullable', 'array'],
            'members.*.name' => ['nullable', 'string', 'max:255'],
            'members.*.jobTitle' => ['nullable', 'string', 'max:255'],
            'members.*.role' => ['nullable', 'string', 'max:255'],
            'duties' => ['nullable', 'array'],
            'duties.*' => ['nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'template_key.required' => 'نوع اللجنة أو الفريق مطلوب.',
            'template_key.Illuminate\Validation\Rules\Enum' => 'نوع اللجنة المختار غير صالح.',
            'title.required' => 'اسم اللجنة مطلوب.',
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'status.Illuminate\Validation\Rules\Enum' => 'حالة السجل غير صالحة.',
        ];
    }
}
