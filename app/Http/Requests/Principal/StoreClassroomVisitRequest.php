<?php

namespace App\Http\Requests\Principal;

use App\Enums\ClassroomVisitObserverRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreClassroomVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() || $this->user()?->isVicePrincipal();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'observer_role' => ['required', 'string', Rule::in(array_column(ClassroomVisitObserverRole::cases(), 'value'))],
            'observer_user_id' => ['nullable', 'integer', 'exists:users,id'],
            'teacher_user_id' => ['required', 'integer', 'exists:users,id'],
            'classroom_id' => ['nullable', 'integer', 'exists:school_classrooms,id'],
            'visit_date' => ['required', 'date'],
            'period_number' => ['required', 'integer', 'min:1', 'max:10'],
            'subject' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
