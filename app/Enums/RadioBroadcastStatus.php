<?php

namespace App\Enums;

enum RadioBroadcastStatus: string
{
    case DRAFT = 'draft';
    case SCHEDULED = 'scheduled';
    case PRESENTED = 'presented';
    case ARCHIVED = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::SCHEDULED => 'مجدولة',
            self::PRESENTED => 'تم تقديمها',
            self::ARCHIVED => 'مؤرشفة',
        };
    }
}
