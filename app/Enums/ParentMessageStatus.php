<?php

namespace App\Enums;

enum ParentMessageStatus: string
{
    case OPEN = 'open';
    case REPLIED = 'replied';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::OPEN => 'بانتظار رد المدرسة',
            self::REPLIED => 'تم الرد',
            self::CLOSED => 'مغلقة',
        };
    }
}
