<?php

namespace App\Enums;

enum QuduratDifficulty: string
{
    case EASY = 'easy';
    case MEDIUM = 'medium';
    case HARD = 'hard';

    public function label(): string
    {
        return match ($this) {
            self::EASY => 'أساسي',
            self::MEDIUM => 'متوسط',
            self::HARD => 'متقدم',
        };
    }
}
