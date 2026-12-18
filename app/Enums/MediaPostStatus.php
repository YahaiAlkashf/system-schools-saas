<?php

namespace App\Enums;

enum MediaPostStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case ARCHIVED = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::PUBLISHED => 'منشور وموثق',
            self::ARCHIVED => 'مؤرشف',
        };
    }
}
