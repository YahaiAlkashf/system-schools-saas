<?php

namespace App\Enums;

enum ClassroomVisitStatus: string
{
    case SCHEDULED = 'scheduled';
    case COMPLETED = 'completed';
    case RESCHEDULED = 'rescheduled';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::SCHEDULED => 'مجدولة',
            self::COMPLETED => 'مكتملة',
            self::RESCHEDULED => 'مؤجلة',
            self::CANCELLED => 'ملغاة',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $c) => ['value' => $c->value, 'label' => $c->label()], self::cases());
    }
}
