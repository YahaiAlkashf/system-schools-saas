<?php

namespace App\Http\Requests\Principal;

use App\Enums\ResourceBookingStatus;
use App\Models\ResourceBooking;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateResourceBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $booking = $this->route('booking');

        if (
            ! $user ||
            ! ($user->isPrincipal() || $user->isVicePrincipal()) ||
            ! $booking instanceof ResourceBooking
        ) {
            return false;
        }

        return $booking->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['sometimes', 'string', Rule::enum(ResourceBookingStatus::class)],
            'execution_report' => ['nullable', 'string', 'max:3000'],
            'room_condition' => ['nullable', 'string', 'max:150'],
            'rating' => ['nullable', 'string', 'max:40'],
        ];
    }
}
