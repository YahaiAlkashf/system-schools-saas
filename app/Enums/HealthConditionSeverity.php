<?php

namespace App\Enums;

enum HealthConditionSeverity: string
{
    case LOW = 'low';
    case MODERATE = 'moderate';
    case HIGH = 'high';
    case CRITICAL = 'critical';

    public function label(): string
    {
        return match ($this) {
            self::LOW => 'بسيطة / متابعة',
            self::MODERATE => 'متوسطة',
            self::HIGH => 'عالية (تتطلب عناية)',
            self::CRITICAL => 'حرجة (طوارئ فورية)',
        };
    }
}
