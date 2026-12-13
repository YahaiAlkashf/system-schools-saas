<?php

namespace App\Http\Requests\AdminStaff;

use App\Enums\AdminOperationalDomain;
use App\Enums\AdminOperationalTaskStatus;
use App\Models\AdminOperationalTask;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminOperationalTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $task = $this->route('operationalTask');

        if (! $user || ! $user->isAdminStaff() || ! $task instanceof AdminOperationalTask) {
            return false;
        }

        return $task->school_id === $user->school_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'domain' => ['sometimes', 'string', Rule::enum(AdminOperationalDomain::class)],
            'term' => ['sometimes', 'integer', 'in:1,2,3'],
            'title' => ['sometimes', 'string', 'min:3', 'max:255'],
            'target_indicator' => ['nullable', 'string', 'max:255'],
            'evidence_summary' => ['nullable', 'string', 'max:2000'],
            'evidence_link' => ['nullable', 'url', 'max:500'],
            'status' => ['sometimes', 'string', Rule::enum(AdminOperationalTaskStatus::class)],
            'due_date' => ['nullable', 'date'],
        ];
    }
}
