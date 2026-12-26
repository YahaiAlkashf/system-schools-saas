<?php

namespace App\Http\Requests\Principal;

use App\Enums\RadioBroadcastStatus;
use App\Enums\RadioThemeCategory;
use App\Models\SchoolRadioBroadcast;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRadioBroadcastRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolRadioBroadcast|null $broadcast */
        $broadcast = $this->route('broadcast');

        return $broadcast !== null && $broadcast->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1500'],
            'theme_category' => ['sometimes', 'required', Rule::enum(RadioThemeCategory::class)],
            'broadcast_date' => ['nullable', 'date'],
            'supervisor_name' => ['nullable', 'string', 'max:120'],
            'classroom_name' => ['nullable', 'string', 'max:120'],
            'status' => ['sometimes', 'required', Rule::enum(RadioBroadcastStatus::class)],
            'segments' => ['sometimes', 'array', 'min:1'],
            'segments.*.title' => ['required_with:segments', 'string', 'max:120'],
            'segments.*.content' => ['required_with:segments', 'string', 'max:2000'],
            'segments.*.student_name' => ['nullable', 'string', 'max:120'],
            'segments.*.duration_min' => ['nullable', 'integer', 'min:1', 'max:30'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
