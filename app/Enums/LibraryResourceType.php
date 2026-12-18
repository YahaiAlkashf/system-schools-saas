<?php

namespace App\Enums;

enum LibraryResourceType: string
{
    case BOOK = 'book';
    case WORKSHEET = 'worksheet';
    case GUIDE = 'guide';
    case VIDEO_LINK = 'video_link';
    case EXAM_SAMPLE = 'exam_sample';

    public function label(): string
    {
        return match ($this) {
            self::BOOK => 'كتاب / مقرر رقمي',
            self::WORKSHEET => 'ورقة عمل إثرائية / علاجية',
            self::GUIDE => 'دليل إجرائي وتنظيمي',
            self::VIDEO_LINK => 'درس مرئي / رابط تفاعلي',
            self::EXAM_SAMPLE => 'نموذج اختبار وتدريب',
        };
    }
}
