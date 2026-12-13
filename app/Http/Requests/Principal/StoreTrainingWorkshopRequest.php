<?php

namespace App\Http\Requests\Principal;

use App\Enums\TrainingDeliveryMode;
use App\Enums\TrainingWorkshopStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTrainingWorkshopRequest extends FormRequest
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
            'trainer_name' => ['required', 'string', 'max:120'],
            'delivery_mode' => ['required', Rule::enum(TrainingDeliveryMode::class)],
            'workshop_date' => ['required', 'date'],
            'hours' => ['required', 'integer', 'min:1', 'max:100'],
            'location_or_link' => ['nullable', 'string', 'max:500'],
            'status' => ['required', Rule::enum(TrainingWorkshopStatus::class)],
            'description' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
