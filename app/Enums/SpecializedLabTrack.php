<?php

namespace App\Enums;

enum SpecializedLabTrack: string
{
    case ENGLISH_IELTS = 'english_ielts';
    case SCIENCE_LAB = 'science_lab';
    case VOCATIONAL_CAREER = 'vocational_career';

    public function label(): string
    {
        return match ($this) {
            self::ENGLISH_IELTS => 'محاكي الإنجليزية (A1 → IELTS)',
            self::SCIENCE_LAB => 'المختبر العلمي التفاعلي',
            self::VOCATIONAL_CAREER => 'التعليم المهني والتقني',
        };
    }
}
