<?php

namespace App\Enums;

enum AiToolType: string
{
    case SCHOOL_RADIO = 'school_radio';
    case LEARNING_LOSS_PLAN = 'learning_loss_plan';
    case SUPERVISION_VISIT = 'supervision_visit';
    case OFFICIAL_REPORT = 'official_report';
    case EXAM_QUESTIONS = 'exam_questions';

    public function label(): string
    {
        return match ($this) {
            self::SCHOOL_RADIO => 'توليد إذاعة مدرسية متكاملة',
            self::LEARNING_LOSS_PLAN => 'خطة معالجة الفاقد التعليمي',
            self::SUPERVISION_VISIT => 'تقرير وتوصيات الزيارة الإشرافية',
            self::OFFICIAL_REPORT => 'صياغة التقارير والخطابات الرسمية',
            self::EXAM_QUESTIONS => 'توليد أسئلة اختبارات (بلوم)',
        };
    }
}
