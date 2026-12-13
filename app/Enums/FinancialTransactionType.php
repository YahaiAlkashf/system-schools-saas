<?php

namespace App\Enums;

enum FinancialTransactionType: string
{
    case RECEIPT = 'receipt';
    case EXPENSE = 'expense';
    case CUSTODY_ADVANCE = 'custody_advance';

    public function label(): string
    {
        return match ($this) {
            self::RECEIPT => 'سند قبض / إيراد',
            self::EXPENSE => 'أمر صرف / فاتورة',
            self::CUSTODY_ADVANCE => 'عهدة مالية',
        };
    }
}
