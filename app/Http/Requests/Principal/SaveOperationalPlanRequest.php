<?php

namespace App\Http\Requests\Principal;

use App\Enums\OperationalPlanStatus;
use App\Models\OperationalPlan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveOperationalPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->isPrincipal()) {
            return false;
        }

        /** @var OperationalPlan|null $plan */
        $plan = $this->route('operationalPlan');
        if ($plan && $plan->school_id !== $user->school_id) {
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
            'academic_year' => ['required', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:255'],
            'status' => ['nullable', 'string', Rule::enum(OperationalPlanStatus::class)],
            'school_info' => ['nullable', 'array'],
            'general_data' => ['nullable', 'array'],
            'admin_staff' => ['nullable', 'array'],
            'teachers' => ['nullable', 'array'],
            'identity' => ['nullable', 'array'],
            'committee' => ['nullable', 'array'],
            'swot' => ['nullable', 'array'],
            'goals' => ['nullable', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'academic_year.required' => 'العام الدراسي مطلوب.',
            'title.required' => 'عنوان الخطة التشغيلية مطلوب.',
            'status.Illuminate\Validation\Rules\Enum' => 'حالة الخطة غير صالحة.',
        ];
    }
}
