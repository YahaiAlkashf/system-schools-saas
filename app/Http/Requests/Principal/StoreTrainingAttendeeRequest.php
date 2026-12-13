<?php

namespace App\Http\Requests\Principal;

use App\Models\SchoolTrainingWorkshop;
use Illuminate\Foundation\Http\FormRequest;

class StoreTrainingAttendeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolTrainingWorkshop|null $workshop */
        $workshop = $this->route('workshop');

        return $workshop !== null && $workshop->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'attendee_name' => ['required', 'string', 'max:120'],
            'attendee_role' => ['nullable', 'string', 'max:80'],
            'attended' => ['nullable', 'boolean'],
            'badge_title' => ['nullable', 'string', 'max:100'],
        ];
    }
}
