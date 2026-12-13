<?php

namespace App\Http\Requests\AdminStaff;

use App\Enums\AdminTicketCategory;
use App\Enums\AdminTicketPriority;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdminTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdminStaff() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category' => ['required', 'string', Rule::enum(AdminTicketCategory::class)],
            'priority' => ['required', 'string', Rule::enum(AdminTicketPriority::class)],
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'target_entity' => ['nullable', 'string', 'max:150'],
            'reference_no' => ['nullable', 'string', 'max:80'],
            'details' => ['nullable', 'string', 'max:3000'],
            'reported_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'يرجى كتابة موضوع البلاغ أو المعاملة.',
            'category.required' => 'يرجى اختيار نوع البلاغ.',
        ];
    }
}
