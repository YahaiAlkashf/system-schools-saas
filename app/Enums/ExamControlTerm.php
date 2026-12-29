<?php

namespace App\Enums;

enum ExamControlTerm: string
{
    case FIRST = 'first';
    case SECOND = 'second';
    case THIRD = 'third';

    public function label(): string
    {
        return match ($this) {
            self::FIRST => 'الفصل الدراسي الأول',
            self::SECOND => 'الفصل الدراسي الثاني',
            self::THIRD => 'الفصل الدراسي الثالث / الدور الثاني',
        };
    }
}
