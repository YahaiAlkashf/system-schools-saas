<?php

namespace App\Enums;

enum WhatsAppConnectionStatus: string
{
    case DISCONNECTED = 'disconnected';
    case CONNECTING = 'connecting';
    case CONNECTED = 'connected';

    public function label(): string
    {
        return match ($this) {
            self::DISCONNECTED => 'غير متصل',
            self::CONNECTING => 'بانتظار مسح الباركود (QR)',
            self::CONNECTED => 'متصل وجاهز للإرسال',
        };
    }
}
