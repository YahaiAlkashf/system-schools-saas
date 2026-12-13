<?php

namespace App\Enums;

enum InvoiceStatus: string
{
    case DRAFT = 'draft';
    case ISSUED = 'issued';
    case PAID = 'paid';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::ISSUED => 'صادرة (بانتظار السداد)',
            self::PAID => 'مدفوعة',
            self::CANCELLED => 'ملغاة',
        };
    }
}
