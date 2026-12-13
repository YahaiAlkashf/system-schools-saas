<?php

namespace App\Enums;

enum EtecMaturityLevel: string
{
    case INITIATING = 'initiating';
    case STARTING = 'starting';
    case PROGRESSING = 'progressing';
    case EXCELLING = 'excelling';

    public function label(): string
    {
        return match ($this) {
            self::INITIATING => 'التهيئة (المستوى 1)',
            self::STARTING => 'الانطلاق (المستوى 2)',
            self::PROGRESSING => 'التقدم (المستوى 3)',
            self::EXCELLING => 'التميز (المستوى 4)',
        };
    }

    public function defaultScore(): int
    {
        return match ($this) {
            self::INITIATING => 35,
            self::STARTING => 60,
            self::PROGRESSING => 80,
            self::EXCELLING => 95,
        };
    }
}
