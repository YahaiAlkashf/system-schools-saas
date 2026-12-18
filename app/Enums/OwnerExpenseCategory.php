<?php

namespace App\Enums;

enum OwnerExpenseCategory: string
{
    case CAPEX_DEV = 'capex_dev';
    case GOV_LICENSING = 'gov_licensing';
    case OPEX_MONTHLY = 'opex_monthly';
    case ADDONS = 'addons';

    public function label(): string
    {
        return match ($this) {
            self::CAPEX_DEV => 'تأسيس وبرمجة (CAPEX)',
            self::GOV_LICENSING => 'رسوم واشتراكات حكومية',
            self::OPEX_MONTHLY => 'تشغيل وسيرفرات (OPEX)',
            self::ADDONS => 'إضافات وخدمات مساندة',
        };
    }
}
