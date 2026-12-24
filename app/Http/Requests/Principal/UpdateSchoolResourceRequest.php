<?php

namespace App\Http\Requests\Principal;

use App\Enums\LabResourceType;
use App\Models\SchoolResource;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolResourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolResource|null $resource */
        $resource = $this->route('resource');

        return $resource !== null && $resource->school_id === $this->user()?->school_id;
    }

    protected function prepareForValidation(): void
    {
        $merge = [];
        if (is_string($this->input('name'))) {
            $merge['name'] = trim($this->input('name'));
        }
        if ($this->has('location')) {
            $loc = is_string($this->input('location')) ? trim($this->input('location')) : null;
            $merge['location'] = $loc !== '' ? $loc : null;
        }
        if ($merge !== []) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:140'],
            'type' => ['sometimes', 'required', Rule::enum(LabResourceType::class)],
            'capacity' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:500'],
            'location' => ['sometimes', 'nullable', 'string', 'max:140'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
