<?php

namespace App\Http\Requests\Principal;

use App\Enums\TrainingDeliveryMode;
use App\Enums\TrainingWorkshopStatus;
use App\Models\SchoolTrainingWorkshop;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTrainingWorkshopRequest extends FormRequest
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
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'trainer_name' => ['sometimes', 'required', 'string', 'max:120'],
            'delivery_mode' => ['sometimes', 'required', Rule::enum(TrainingDeliveryMode::class)],
            'workshop_date' => ['sometimes', 'required', 'date'],
            'hours' => ['sometimes', 'required', 'integer', 'min:1', 'max:100'],
            'location_or_link' => ['nullable', 'string', 'max:500'],
            'status' => ['sometimes', 'required', Rule::enum(TrainingWorkshopStatus::class)],
            'description' => ['nullable', 'string', 'max:1500'],
        ];
    }
}
