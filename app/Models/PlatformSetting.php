<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
    ];

    public const KEY_DEFAULT_ANNUAL_PRICE = 'default_annual_price';

    public static function getValue(string $key, mixed $default = null): mixed
    {
        $row = static::where('key', $key)->first();

        return $row !== null ? $row->value : $default;
    }

    public static function setValue(string $key, mixed $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => $value !== null ? (string) $value : null]
        );
    }

    public static function defaultAnnualPrice(): float
    {
        return (float) static::getValue(self::KEY_DEFAULT_ANNUAL_PRICE, 1500);
    }
}
