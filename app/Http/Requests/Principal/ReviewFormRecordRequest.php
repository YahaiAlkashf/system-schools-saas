<?php

namespace App\Http\Requests\Principal;

use Illuminate\Foundation\Http\FormRequest;

class ReviewFormRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // ملاحظات الإعادة إلزامية، وفي بقية الإجراءات اختيارية.
            'notes' => [$this->routeIs('principal.approvals.return') ? 'required' : 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'notes.required' => 'يرجى كتابة ملاحظات التعديل قبل إعادة السجل للوكيل.',
            'notes.max' => 'الملاحظات يجب ألا تتجاوز 1000 حرف.',
        ];
    }
}
