<?php

namespace App\Notifications;

use App\Models\School;
use App\Models\SchoolContract;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ContractSignedNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly School $school,
        private readonly SchoolContract $contract,
        private readonly bool $activated
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $title = $this->activated
            ? "وقّعت مدرسة {$this->school->name} على العقد وتم تفعيل الاشتراك"
            : "وقّعت مدرسة {$this->school->name} على العقد — بانتظار تأكيد الدفع";

        return [
            'title' => $title,
            'school_id' => $this->school->id,
            'school_name' => $this->school->name,
            'contract_id' => $this->contract->id,
            'contract_number' => $this->contract->contract_number,
            'activated' => $this->activated,
            'url' => "/super-admin/schools/{$this->school->id}",
        ];
    }
}
