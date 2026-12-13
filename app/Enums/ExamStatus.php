<?php

namespace App\Enums;

enum ExamStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case GRADED = 'graded';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::PUBLISHED => 'معتمد للتطبيق',
            self::GRADED => 'تم التصحيح والتحليل',
        };
    }
}
