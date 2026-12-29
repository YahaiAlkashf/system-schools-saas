<?php

namespace App\Http\Requests\Principal\ExamControl;

use App\Enums\ExamControlImportSource;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportExamDataRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'import_source' => ['required', Rule::enum(ExamControlImportSource::class)],
            'raw_lines' => ['required', 'string', 'max:50000'],
        ];
    }
}
