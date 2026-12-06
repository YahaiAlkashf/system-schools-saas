<?php

namespace App\Enums;

enum VpTrack: string
{
    case EDUCATIONAL = 'educational';
    case SCHOOL_AFFAIRS = 'school_affairs';
    case STUDENT_AFFAIRS = 'student_affairs';
    case GENERAL = 'general';

    public function label(): string
    {
        return match ($this) {
            self::EDUCATIONAL => 'الشؤون التعليمية',
            self::SCHOOL_AFFAIRS => 'الشؤون المدرسية',
            self::STUDENT_AFFAIRS => 'شؤون الطلاب',
            self::GENERAL => 'وكيل شامل',
        };
    }

    /**
     * Full role title used in staff lists, headers and exports.
     */
    public function title(): string
    {
        return match ($this) {
            self::EDUCATIONAL => 'وكيل الشؤون التعليمية',
            self::SCHOOL_AFFAIRS => 'وكيل الشؤون المدرسية',
            self::STUDENT_AFFAIRS => 'وكيل شؤون الطلاب',
            self::GENERAL => 'وكيل شامل',
        };
    }

    /**
     * Select options in the form [value => label].
     *
     * @return array<string, string>
     */
    public static function options(): array
    {
        $options = [];

        foreach (self::cases() as $track) {
            $options[$track->value] = $track->title();
        }

        return $options;
    }
}
