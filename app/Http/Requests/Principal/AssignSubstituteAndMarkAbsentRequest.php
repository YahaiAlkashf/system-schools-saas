<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class AssignSubstituteAndMarkAbsentRequest extends FormRequest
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
            'waiting_date' => ['required', 'date'],
            'day_of_week' => ['required', 'integer', 'min:0', 'max:4'],
            'period_number' => ['required', 'integer', 'min:1', 'max:10'],
            'classroom_id' => ['required', 'integer', 'exists:school_classrooms,id'],
            'absent_teacher_id' => ['required', 'integer', 'exists:users,id'],
            'substitute_teacher_id' => ['required', 'integer', 'exists:users,id', 'different:absent_teacher_id'],
            'subject' => ['nullable', 'string', 'max:120'],
            'mark_absent' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
