<?php

namespace App\Enums;

enum ClassroomVisitObserverRole: string
{
    case PRINCIPAL = 'principal';
    case VICE_PRINCIPAL = 'vice_principal';

    public function label(): string
    {
        return match ($this) {
            self::PRINCIPAL => 'مدير / مديرة المدرسة',
            self::VICE_PRINCIPAL => 'وكيل / وكيلة المدرسة',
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
