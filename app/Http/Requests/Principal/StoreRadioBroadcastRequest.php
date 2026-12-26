<?php

namespace App\Http\Requests\Principal;

use App\Enums\RadioBroadcastStatus;
use App\Enums\RadioThemeCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRadioBroadcastRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->school_id !== null;
    }

    public function rules(): array
    {
        return [
            'academic_year' => ['nullable', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1500'],
            'theme_category' => ['required', Rule::enum(RadioThemeCategory::class)],
            'broadcast_date' => ['nullable', 'date'],
            'supervisor_name' => ['nullable', 'string', 'max:120'],
            'classroom_name' => ['nullable', 'string', 'max:120'],
            'status' => ['required', Rule::enum(RadioBroadcastStatus::class)],
            'segments' => ['required', 'array', 'min:1'],
            'segments.*.title' => ['required', 'string', 'max:120'],
            'segments.*.content' => ['required', 'string', 'max:2000'],
            'segments.*.student_name' => ['nullable', 'string', 'max:120'],
            'segments.*.duration_min' => ['nullable', 'integer', 'min:1', 'max:30'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
