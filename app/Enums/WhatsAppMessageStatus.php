<?php

namespace App\Enums;

enum WhatsAppMessageStatus: string
{
    case SENT = 'sent';
    case SANDBOX = 'sandbox';
    case FAILED = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::SENT => 'تم الإرسال',
            self::SANDBOX => 'وضع تجريبي (Sandbox)',
            self::FAILED => 'فشل الإرسال',
        };
    }
}
