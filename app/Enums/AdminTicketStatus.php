<?php

namespace App\Enums;

enum AdminTicketStatus: string
{
    case IN_PROGRESS = 'in_progress';
    case OVERDUE = 'overdue';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::IN_PROGRESS => 'قيد المتابعة',
            self::OVERDUE => 'متأخر',
            self::CLOSED => 'تم الإغلاق',
        };
    }
}
