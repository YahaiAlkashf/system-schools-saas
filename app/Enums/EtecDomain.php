<?php

namespace App\Enums;

enum EtecDomain: string
{
    case SCHOOL_ADMINISTRATION = 'school_administration';
    case TEACHING_LEARNING = 'teaching_learning';
    case LEARNING_OUTCOMES = 'learning_outcomes';
    case SCHOOL_ENVIRONMENT = 'school_environment';

    public function label(): string
    {
        return match ($this) {
            self::SCHOOL_ADMINISTRATION => 'الإدارة المدرسية',
            self::TEACHING_LEARNING => 'التعليم والتعلم',
            self::LEARNING_OUTCOMES => 'نواتج التعلم (نافس)',
            self::SCHOOL_ENVIRONMENT => 'البيئة المدرسية',
        };
    }
}
