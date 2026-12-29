<?php

namespace App\Enums;

enum ExamControlImportSource: string
{
    case MANUAL = 'manual';
    case NOOR = 'noor';
    case MADRASATI = 'madrasati';

    public function label(): string
    {
        return match ($this) {
            self::MANUAL => 'إدخال يدوي',
            self::NOOR => 'نظام نور',
            self::MADRASATI => 'منصة مدرستي',
        };
    }
}
