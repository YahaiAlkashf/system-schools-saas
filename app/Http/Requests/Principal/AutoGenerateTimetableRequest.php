<?php

namespace App\Http\Requests\Principal;

use App\Enums\CurriculumStagePlan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AutoGenerateTimetableRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user()?->isPrincipal() || $this->user()?->isVicePrincipal())
            && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'stage_plan' => ['required', 'string', Rule::enum(CurriculumStagePlan::class)],
            'replace_existing' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'stage_plan.required' => 'يرجى اختيار خطة المرحلة الدراسية للتوليد التلقائي.',
        ];
    }
}
