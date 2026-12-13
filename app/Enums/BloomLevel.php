<?php

namespace App\Enums;

enum BloomLevel: string
{
    case REMEMBERING = 'remembering';
    case UNDERSTANDING = 'understanding';
    case APPLYING = 'applying';
    case ANALYZING = 'analyzing';
    case EVALUATING = 'evaluating';
    case CREATING = 'creating';

    public function label(): string
    {
        return match ($this) {
            self::REMEMBERING => 'التذكر',
            self::UNDERSTANDING => 'الفهم والاستيعاب',
            self::APPLYING => 'التطبيق',
            self::ANALYZING => 'التحليل',
            self::EVALUATING => 'التقويم',
            self::CREATING => 'الإبداع والتركيب',
        };
    }
}
