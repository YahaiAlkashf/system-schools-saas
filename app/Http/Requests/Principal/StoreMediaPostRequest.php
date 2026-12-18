<?php

namespace App\Http\Requests\Principal;

use App\Enums\MediaPostStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:80'],
            'channel' => ['nullable', 'string', 'max:80'],
            'publish_date' => ['required', 'date'],
            'status' => ['required', Rule::enum(MediaPostStatus::class)],
            'content' => ['required', 'string', 'max:3000'],
            'media_link' => ['nullable', 'url', 'max:500'],
            'coordinator_name' => ['nullable', 'string', 'max:120'],
        ];
    }
}
