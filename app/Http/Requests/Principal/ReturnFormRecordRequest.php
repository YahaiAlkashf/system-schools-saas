<?php

namespace App\Http\Requests\Principal;

use App\Models\SchoolFormRecord;
use Illuminate\Foundation\Http\FormRequest;

class ReturnFormRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $record = $this->route('schoolFormRecord');

        if (! $user || ! $user->isPrincipal() || ! $record instanceof SchoolFormRecord) {
            return false;
        }

        return $record->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'review_notes' => ['required', 'string', 'min:3', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'review_notes.required' => 'يرجى كتابة ملاحظة التعديل للوكيل قبل إعادة المعاملة.',
            'review_notes.min' => 'يرجى كتابة ملاحظة واضحة لا تقل عن 3 أحرف.',
            'review_notes.max' => 'الملاحظة يجب ألا تتجاوز 1000 حرف.',
        ];
    }
}
