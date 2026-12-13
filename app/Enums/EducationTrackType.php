<?php

namespace App\Enums;

enum EducationTrackType: string
{
    case PUBLIC = 'public';
    case PRIVATE = 'private';
    case INTERNATIONAL = 'international';

    public function label(): string
    {
        return match ($this) {
            self::PUBLIC => 'التعليم الحكومي',
            self::PRIVATE => 'التعليم الأهلي',
            self::INTERNATIONAL => 'التعليم العالمي',
        };
    }
}
