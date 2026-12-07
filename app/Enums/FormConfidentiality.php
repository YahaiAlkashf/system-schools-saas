<?php

namespace App\Enums;

/**
 * مستوى سرية السجل: سري أو غير سري فقط.
 */
enum FormConfidentiality: string
{
    case CONFIDENTIAL = 'confidential';
    case NOT_CONFIDENTIAL = 'not_confidential';

    public function label(): string
    {
        return match ($this) {
            self::CONFIDENTIAL => 'سري',
            self::NOT_CONFIDENTIAL => 'غير سري',
        };
    }

    /**
     * @return array<string, string>
     */
    public static function options(): array
    {
        $options = [];

        foreach (self::cases() as $level) {
            $options[$level->value] = $level->label();
        }

        return $options;
    }
}
