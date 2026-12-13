<?php

namespace App\Enums;

enum TeacherRank: string
{
    case ASSISTANT_TEACHER = 'assistant_teacher';
    case TEACHER = 'teacher';
    case PRACTITIONER = 'practitioner';
    case ADVANCED = 'advanced';
    case EXPERT = 'expert';

    public function label(): string
    {
        return match ($this) {
            self::ASSISTANT_TEACHER => 'مساعد معلم',
            self::TEACHER => 'معلم',
            self::PRACTITIONER => 'معلم ممارس',
            self::ADVANCED => 'معلم متقدم',
            self::EXPERT => 'معلم خبير',
        };
    }

    public function baseSalary(): float
    {
        return match ($this) {
            self::ASSISTANT_TEACHER => 5200.0,
            self::TEACHER => 6500.0,
            self::PRACTITIONER => 7570.0,
            self::ADVANCED => 9950.0,
            self::EXPERT => 12650.0,
        };
    }

    public function annualIncrement(): float
    {
        return match ($this) {
            self::ASSISTANT_TEACHER => 300.0,
            self::TEACHER => 400.0,
            self::PRACTITIONER => 500.0,
            self::ADVANCED => 540.0,
            self::EXPERT => 600.0,
        };
    }

    public function transportAllowance(): float
    {
        return match ($this) {
            self::ASSISTANT_TEACHER, self::TEACHER => 700.0,
            self::PRACTITIONER, self::ADVANCED => 700.0,
            self::EXPERT => 900.0,
        };
    }
}
