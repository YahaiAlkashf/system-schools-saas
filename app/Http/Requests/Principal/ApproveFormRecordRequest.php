<?php

namespace App\Http\Requests\Principal;

use App\Models\SchoolFormRecord;
use Illuminate\Foundation\Http\FormRequest;

class ApproveFormRecordRequest extends FormRequest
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
            'review_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'review_notes.max' => 'الملاحظة يجب ألا تتجاوز 1000 حرف.',
        ];
    }
}
