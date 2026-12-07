<?php

namespace App\Http\Requests\Counselor;

use App\Models\CounselingCase;
use Illuminate\Foundation\Http\FormRequest;

class StoreCounselingSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $case = $this->route('counselingCase');

        if (! $user || ! $user->isCounselor() || ! $case instanceof CounselingCase) {
            return false;
        }

        return $case->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'session_date' => ['required', 'date'],
            'session_type' => ['required', 'string', 'in:individual,parent_meeting,teacher_coordination,group,follow_up'],
            'notes' => ['required', 'string', 'min:3', 'max:4000'],
            'recommendations' => ['nullable', 'string', 'max:2000'],
            'next_session_date' => ['nullable', 'date', 'after_or_equal:session_date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'session_date.required' => 'يرجى تحديد تاريخ الجلسة.',
            'notes.required' => 'يرجى كتابة محضر وملاحظات الجلسة.',
            'next_session_date.after_or_equal' => 'موعد الجلسة القادمة يجب أن يكون بعد أو يساوي تاريخ الجلسة.',
        ];
    }
}
