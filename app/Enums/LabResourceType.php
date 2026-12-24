<?php

namespace App\Enums;

enum LabResourceType: string
{
    case LEARNING_RESOURCES = 'learning_resources';
    case COMPUTER_LAB = 'computer_lab';
    case SCIENCE_LAB = 'science_lab';
    case PHYSICS_BIOLOGY_LAB = 'physics_biology_lab';
    case ENGLISH_LAB = 'english_lab';
    case EQUIPMENT_LOAN = 'equipment_loan';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::LEARNING_RESOURCES => 'قاعة مصادر التعلم',
            self::COMPUTER_LAB => 'معمل الحاسب الآلي',
            self::SCIENCE_LAB => 'مختبر العلوم والكيمياء',
            self::PHYSICS_BIOLOGY_LAB => 'مختبر الفيزياء والأحياء',
            self::ENGLISH_LAB => 'معمل اللغة الإنجليزية',
            self::EQUIPMENT_LOAN => 'استعارة أجهزة للفصل الدراسي',
            self::OTHER => 'قاعة / مرفق آخر',
        };
    }

    public function defaultCapacity(): int
    {
        return match ($this) {
            self::EQUIPMENT_LOAN => 10,
            default => 30,
        };
    }
}
