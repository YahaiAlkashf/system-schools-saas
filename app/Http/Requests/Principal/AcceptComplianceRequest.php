<?php

namespace App\Http\Requests\Principal;

use App\Enums\ComplianceAgreementType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AcceptComplianceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'agreement_type' => ['nullable', 'string', Rule::in(array_column(ComplianceAgreementType::cases(), 'value'))],
            'acknowledged_noor_reference' => ['required', 'accepted'],
            'acknowledged_pdpl' => ['required', 'accepted'],
            'acknowledged_no_duplication' => ['required', 'accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'acknowledged_noor_reference.accepted' => 'يجب تأكيد الإقرار بمرجعية الأنظمة الوزارية (نور • مدرستي • فارس • حضوري).',
            'acknowledged_pdpl.accepted' => 'يجب تأكيد الالتزام بنظام حماية البيانات الشخصية (PDPL / سدايا).',
            'acknowledged_no_duplication.accepted' => 'يجب تأكيد الالتزام بمبدأ عدم الازدواجية التنظيمية.',
        ];
    }
}
