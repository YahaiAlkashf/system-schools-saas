<?php

namespace App\Http\Requests\Principal;

use App\Enums\IhsanCampaignStatus;
use App\Models\IhsanCampaign;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveIhsanCampaignRequest extends FormRequest
{
    public function authorize(): bool
    {
        $campaign = $this->route('campaign');
        if ($campaign instanceof IhsanCampaign) {
            return $campaign->school_id === $this->user()?->school_id;
        }

        return $this->user()?->isPrincipal() && $this->user()?->school_id !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'target_amount' => ['required', 'numeric', 'min:1', 'max:9999999'],
            'status' => ['nullable', 'string', Rule::enum(IhsanCampaignStatus::class)],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'يرجى كتابة اسم الحملة الخيرية.',
            'target_amount.required' => 'يرجى تحديد المبلغ المستهدف للحملة.',
            'target_amount.min' => 'المبلغ المستهدف يجب أن يكون أكبر من صفر.',
            'ends_at.after_or_equal' => 'تاريخ نهاية الحملة يجب أن يكون بعد أو يساوي تاريخ البداية.',
        ];
    }
}
