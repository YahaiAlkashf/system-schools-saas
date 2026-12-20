<?php

namespace App\Enums;

enum TeacherInquiryDecision: string
{
    case ACCEPTED = 'accepted';
    case REJECTED = 'rejected';
    case NEEDS_REVIEW = 'needs_review';

    public function label(): string
    {
        return match ($this) {
            self::ACCEPTED => 'قبول العذر (بعذر)',
            self::REJECTED => 'عدم قبول العذر (بدون عذر)',
            self::NEEDS_REVIEW => 'يحتاج مراجعة إضافية',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(fn (self $case) => $case->value, self::cases());
    }
}
