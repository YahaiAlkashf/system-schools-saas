<?php

namespace App\Enums;

enum IhsanPaymentMethod: string
{
    case CASH = 'cash';
    case TRANSFER = 'transfer';
    case IN_KIND = 'in_kind';

    public function label(): string
    {
        return match ($this) {
            self::CASH => 'نقدي',
            self::TRANSFER => 'تحويل / مدى',
            self::IN_KIND => 'مساهمة عينية',
        };
    }
}
