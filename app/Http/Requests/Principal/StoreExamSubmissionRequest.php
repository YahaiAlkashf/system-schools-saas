<?php

namespace App\Http\Requests\Principal;

use App\Models\SchoolSmartExam;
use Illuminate\Foundation\Http\FormRequest;

class StoreExamSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var SchoolSmartExam|null $exam */
        $exam = $this->route('exam');

        return $exam !== null && $exam->school_id === $this->user()?->school_id;
    }

    public function rules(): array
    {
        return [
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'student_name' => ['required', 'string', 'max:140'],
            'classroom_name' => ['nullable', 'string', 'max:80'],
            'answers' => ['required', 'array', 'min:1'],
            'answers.*' => ['nullable', 'in:A,B,C,D'],
        ];
    }
}
