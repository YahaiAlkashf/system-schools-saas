<?php

namespace App\Http\Requests\Principal;

use App\Enums\MeetingRoomStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMeetingSessionRequest extends FormRequest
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
            'committee_name' => ['nullable', 'string', 'max:140'],
            'meeting_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:20'],
            'meeting_link' => ['nullable', 'url', 'max:500'],
            'chairperson_name' => ['nullable', 'string', 'max:120'],
            'status' => ['required', Rule::enum(MeetingRoomStatus::class)],
            'attendees' => ['nullable', 'array'],
            'attendees.*' => ['string', 'max:120'],
            'agenda_items' => ['required', 'array', 'min:1'],
            'agenda_items.*.title' => ['required', 'string', 'max:200'],
            'agenda_items.*.duration_min' => ['required', 'integer', 'min:1', 'max:180'],
            'agenda_items.*.decision' => ['nullable', 'string', 'max:500'],
            'agenda_items.*.done' => ['nullable', 'boolean'],
            'polls' => ['nullable', 'array'],
            'polls.*.question' => ['required_with:polls', 'string', 'max:240'],
            'polls.*.yes' => ['nullable', 'integer', 'min:0'],
            'polls.*.no' => ['nullable', 'integer', 'min:0'],
            'polls.*.abstain' => ['nullable', 'integer', 'min:0'],
            'summary_minutes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
