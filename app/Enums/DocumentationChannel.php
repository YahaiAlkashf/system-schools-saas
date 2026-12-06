<?php

namespace App\Enums;

/**
 * قناة توثيق السجل: المنصة أو الجهة التي وُثّق فيها الإجراء.
 */
enum DocumentationChannel: string
{
    case NOOR = 'noor';
    case MADRASATI = 'madrasati';
    case FARIS = 'faris';
    case SELF_EVALUATION = 'self_evaluation';
    case OUTGOING_INCOMING = 'outgoing_incoming';

    public function label(): string
    {
        return match ($this) {
            self::NOOR => 'نور',
            self::MADRASATI => 'مدرستي',
            self::FARIS => 'فارس',
            self::SELF_EVALUATION => 'التقويم الذاتي',
            self::OUTGOING_INCOMING => 'الصادر والوارد',
        };
    }

    /**
     * @return array<string, string>
     */
    public static function options(): array
    {
        $options = [];

        foreach (self::cases() as $channel) {
            $options[$channel->value] = $channel->label();
        }

        return $options;
    }
}
