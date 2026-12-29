<?php

namespace App\Enums;

enum AwarenessCaseStatus: string
{
    case OPEN = 'open';
    case IN_FOLLOWUP = 'in_followup';
    case CLOSED_SUCCESSFULLY = 'closed_successfully';

    public function label(): string
    {
        return match ($this) {
            self::OPEN => 'مفتوحة',
            self::IN_FOLLOWUP => 'قيد المتابعة',
            self::CLOSED_SUCCESSFULLY => 'مغلقة بنجاح',
        };
    }
}
