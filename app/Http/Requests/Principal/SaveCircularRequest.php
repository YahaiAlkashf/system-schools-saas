<?php

namespace App\Http\Requests\Principal;

use App\Enums\CircularCategory;
use App\Models\Circular;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCircularRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user || ! $user->isPrincipal()) {
            return false;
        }

        /** @var Circular|null $circular */
        $circular = $this->route('circular');
        if ($circular && $circular->school_id !== $user->school_id) {
            return false;
        }

        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'reference_number' => ['nullable', 'string', 'max:50'],
            'category' => ['required', 'string', Rule::enum(CircularCategory::class)],
            'target_audience' => ['nullable', 'string', 'max:100'],
            'issue_date' => ['nullable', 'string', 'max:30'],
            'content' => ['nullable', 'string'],
            'files' => ['nullable', 'array'],
            'files.*' => ['file', 'mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg', 'max:10240'],
            'removed_attachment_ids' => ['nullable', 'array'],
            'removed_attachment_ids.*' => ['integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'عنوان التعميم أو اللائحة مطلوب.',
            'category.required' => 'تصنيف التعميم مطلوب.',
            'category.Illuminate\Validation\Rules\Enum' => 'تصنيف التعميم غير صالح.',
            'files.*.mimes' => 'نوع الملف غير مدعوم. المسموح: PDF, Word, Excel, PNG, JPG.',
            'files.*.max' => 'حجم الملف الواحد يجب ألا يتجاوز 10 ميجابايت.',
        ];
    }
}
