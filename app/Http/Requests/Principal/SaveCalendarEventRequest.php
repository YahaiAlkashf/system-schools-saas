<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class SaveCalendarEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user()?->isPrincipal()
            || $this->user()?->isVicePrincipal()
            || $this->user()?->isCounselor()
            || $this->user()?->isAdminStaff())
            && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'term' => ['nullable', 'integer', 'in:1,2,3'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'يرجى كتابة عنوان الفعالية المدرسية.',
            'start_date.required' => 'يرجى تحديد تاريخ بداية الفعالية.',
            'end_date.after_or_equal' => 'تاريخ النهاية يجب أن يكون بعد أو يساوي تاريخ البداية.',
        ];
    }
}
