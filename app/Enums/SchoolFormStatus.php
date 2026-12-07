<?php

namespace App\Enums;

enum SchoolFormStatus: string
{
    case DRAFT = 'draft';
    case PENDING_APPROVAL = 'pending_approval';
    case RETURNED = 'returned';
    case ISSUED = 'issued';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::PENDING_APPROVAL => 'بانتظار اعتماد المدير',
            self::RETURNED => 'مُعاد للتعديل',
            self::ISSUED => 'معتمد',
        };
    }
}
