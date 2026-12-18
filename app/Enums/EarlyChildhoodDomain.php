<?php

namespace App\Enums;

enum EarlyChildhoodDomain: string
{
    case SENSORY_MOTOR = 'sensory_motor';
    case LANGUAGE_COMM = 'language_comm';
    case SOCIAL_EMOTIONAL = 'social_emotional';
    case COGNITIVE = 'cognitive';

    public function label(): string
    {
        return match ($this) {
            self::SENSORY_MOTOR => 'النمو الحسي والحركي',
            self::LANGUAGE_COMM => 'النمو اللغوي والتواصلي',
            self::SOCIAL_EMOTIONAL => 'النمو الاجتماعي والعاطفي',
            self::COGNITIVE => 'النمو المعرفي والإدراكي',
        };
    }
}
