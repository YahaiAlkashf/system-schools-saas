<?php

namespace App\Enums;

enum PrincipalTitleGender: string
{
    case MALE = 'male';
    case FEMALE = 'female';

    public function label(): string
    {
        return match ($this) {
            self::MALE => 'مدير المدرسة',
            self::FEMALE => 'مديرة المدرسة',
        };
    }

    public static function fromSchoolSector(?string $sector): self
    {
        return $sector === 'girls' ? self::FEMALE : self::MALE;
    }
}
