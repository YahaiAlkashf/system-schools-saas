<?php

namespace App\Http\Requests\Principal;

use App\Enums\LibraryResourceType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDigitalResourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'resource_type' => ['required', Rule::enum(LibraryResourceType::class)],
            'subject_name' => ['required', 'string', 'max:120'],
            'grade_name' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:1000'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'file' => ['nullable', 'file', 'mimes:pdf,doc,docx,ppt,pptx,xlsx,jpg,jpeg,png', 'max:10240'],
        ];
    }
}
