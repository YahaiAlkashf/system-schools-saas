<?php

namespace App\Enums;

enum AwarenessAxis: string
{
    case VALUES_MODERATION = 'values_moderation';
    case NATIONAL_BELONGING = 'national_belonging';
    case CRITICAL_THINKING = 'critical_thinking';
    case DIGITAL_CITIZENSHIP = 'digital_citizenship';
    case FAMILY_CONTAINMENT = 'family_containment';

    public function label(): string
    {
        return match ($this) {
            self::VALUES_MODERATION => 'التأصيل القيمي والاعتدال',
            self::NATIONAL_BELONGING => 'الانتماء الوطني',
            self::CRITICAL_THINKING => 'التفكير النقدي والتحقق',
            self::DIGITAL_CITIZENSHIP => 'المواطنة والأمن الرقمي',
            self::FAMILY_CONTAINMENT => 'الاحتواء النفسي والأسري',
        };
    }
}
