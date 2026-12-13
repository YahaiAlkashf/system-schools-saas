<?php

namespace App\Enums;

enum TrainingDeliveryMode: string
{
    case IN_PERSON = 'in_person';
    case ONLINE = 'online';
    case HYBRID = 'hybrid';

    public function label(): string
    {
        return match ($this) {
            self::IN_PERSON => 'حضوري بالمدرسة',
            self::ONLINE => 'عن بُعد (أونلاين)',
            self::HYBRID => 'مدمج',
        };
    }
}
