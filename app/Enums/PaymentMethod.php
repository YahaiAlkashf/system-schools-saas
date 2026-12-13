<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case BANK_TRANSFER = 'bank_transfer';
    case CHEQUE = 'cheque';
    case CASH = 'cash';
    case DONATION = 'donation';

    public function label(): string
    {
        return match ($this) {
            self::BANK_TRANSFER => 'تحويل بنكي',
            self::CHEQUE => 'شيك بنكي',
            self::CASH => 'نقدي (صندوق)',
            self::DONATION => 'تبرع / دعم',
        };
    }
}
