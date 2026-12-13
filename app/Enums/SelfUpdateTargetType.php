<?php

namespace App\Enums;

enum SelfUpdateTargetType: string
{
    case TEACHER = 'teacher';
    case STUDENT = 'student';

    public function label(): string
    {
        return match ($this) {
            self::TEACHER => 'معلم / موظف',
            self::STUDENT => 'طالب / ولي أمر',
        };
    }
}
