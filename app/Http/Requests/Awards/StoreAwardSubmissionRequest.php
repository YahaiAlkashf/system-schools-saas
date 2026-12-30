<?php

namespace App\Http\Requests\Awards;

use App\Enums\AwardCompetitionTrack;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAwardSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isPrincipal() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'track' => ['required', 'string', Rule::in(array_column(AwardCompetitionTrack::cases(), 'value'))],
            'applicant_name' => ['required', 'string', 'max:180'],
            'title' => ['required', 'string', 'max:240'],
            'summary' => ['required', 'string', 'max:4000'],
            'evidence_links' => ['nullable', 'array'],
            'evidence_links.*' => ['string', 'max:500'],
        ];
    }
}
