<?php

namespace App\Http\Requests\Awards;

use Illuminate\Foundation\Http\FormRequest;

class AssignJudgeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'judge_user_id' => ['required', 'integer', 'exists:users,id'],
        ];
    }
}
