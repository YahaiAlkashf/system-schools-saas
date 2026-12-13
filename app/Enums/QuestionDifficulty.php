<?php

namespace App\Enums;

enum QuestionDifficulty: string
{
    case EASY = 'easy';
    case MEDIUM = 'medium';
    case HARD = 'hard';

    public function label(): string
    {
        return match ($this) {
            self::EASY => 'سهل',
            self::MEDIUM => 'متوسط',
            self::HARD => 'صعب',
        };
    }
}
