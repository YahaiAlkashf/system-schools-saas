<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class SimulateTeacherAbsenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'teacher_user_id' => ['required', 'integer', 'exists:users,id'],
            'day_of_week' => ['required', 'integer', 'min:0', 'max:4'],
        ];
    }
}
