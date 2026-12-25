<?php

namespace App\Http\Requests\Principal;

use App\Enums\MeetingRoomStatus;
use App\Models\SchoolMeetingSession;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMeetingSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolMeetingSession|null $meeting */
        $meeting = $this->route('meeting');

        return $meeting !== null && $meeting->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'status' => ['sometimes', 'required', Rule::enum(MeetingRoomStatus::class)],
            'meeting_link' => ['sometimes', 'nullable', 'url', 'max:500'],
            'agenda_items' => ['sometimes', 'array'],
            'polls' => ['sometimes', 'array'],
            'attendees' => ['sometimes', 'array'],
            'summary_minutes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
