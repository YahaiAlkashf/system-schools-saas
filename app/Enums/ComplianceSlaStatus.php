<?php

namespace App\Enums;

enum ComplianceSlaStatus: string
{
    case ON_TRACK = 'on_track';
    case DUE_SOON = 'due_soon';
    case OVERDUE = 'overdue';
    case ESCALATED = 'escalated';

    public function label(): string
    {
        return match ($this) {
            self::ON_TRACK => 'ضمن المهلة النظامية',
            self::DUE_SOON => 'يقترب موعد الاستحقاق',
            self::OVERDUE => 'متأخر عن المهلة (SLA)',
            self::ESCALATED => 'مُصعّد لمدير المدرسة',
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
