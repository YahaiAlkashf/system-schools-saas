<?php

namespace App\Http\Requests\AdminStaff;

use App\Enums\AdminOperationalDomain;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdminOperationalTaskRequest extends FormRequest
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
            'domain' => ['required', 'string', Rule::enum(AdminOperationalDomain::class)],
            'term' => ['required', 'integer', 'in:1,2,3'],
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'target_indicator' => ['nullable', 'string', 'max:255'],
            'evidence_summary' => ['nullable', 'string', 'max:2000'],
            'evidence_link' => ['nullable', 'url', 'max:500'],
            'due_date' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'يرجى كتابة عنوان البند أو المهمة التشغيلية.',
            'domain.required' => 'يرجى اختيار المجال التشغيلي.',
            'evidence_link.url' => 'يرجى إدخال رابط شاهد صحيح يبدأ بـ http أو https.',
        ];
    }
}
