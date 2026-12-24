<?php

namespace App\Notifications;

use App\Enums\PlatformNotificationType;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SchoolWorkflowNotification extends Notification
{
    use Queueable;

    public function __construct(
        public PlatformNotificationType $type,
        public string $title,
        public string $body,
        public string $url,
        public ?int $schoolId = null,
        public ?string $actorName = null,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => $this->type->value,
            'type_label' => $this->type->label(),
            'title' => $this->title,
            'body' => $this->body,
            'url' => $this->url,
            'school_id' => $this->schoolId,
            'actor_name' => $this->actorName,
        ];
    }
}
