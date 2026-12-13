<?php

namespace App\Http\Requests\AdminStaff;

use App\Enums\AdminTicketPriority;
use App\Enums\AdminTicketStatus;
use App\Models\AdminTicket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $ticket = $this->route('adminTicket');

        if (! $user || ! $user->isAdminStaff() || ! $ticket instanceof AdminTicket) {
            return false;
        }

        return $ticket->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['sometimes', 'string', Rule::enum(AdminTicketStatus::class)],
            'priority' => ['sometimes', 'string', Rule::enum(AdminTicketPriority::class)],
            'reference_no' => ['nullable', 'string', 'max:80'],
            'resolution_notes' => ['nullable', 'string', 'max:3000'],
        ];
    }
}
