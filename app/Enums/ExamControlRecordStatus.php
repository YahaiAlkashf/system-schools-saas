<?php

namespace App\Enums;

enum ExamControlRecordStatus: string
{
    case DRAFT = 'draft';
    case COMPLETED = 'completed';
    case APPROVED = 'approved';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::COMPLETED => 'مكتمل',
            self::APPROVED => 'معتمد رسمياً',
        };
    }
}
