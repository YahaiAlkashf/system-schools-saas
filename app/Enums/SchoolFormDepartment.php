<?php

namespace App\Enums;

enum SchoolFormDepartment: string
{
    case TEACHING_LEARNING = 'teaching_learning';
    case HUMAN_RESOURCES = 'human_resources';
    case FINANCE_FACILITIES = 'finance_facilities';
    case STUDENT_AFFAIRS = 'student_affairs';
    case PLANNING_GOVERNANCE = 'planning_governance';

    public function label(): string
    {
        return match ($this) {
            self::TEACHING_LEARNING => 'التعليم والتعلم',
            self::HUMAN_RESOURCES => 'الموارد البشرية والتطوير',
            self::FINANCE_FACILITIES => 'الشؤون المالية والمرافق',
            self::STUDENT_AFFAIRS => 'شؤون الطلاب والأنشطة',
            self::PLANNING_GOVERNANCE => 'التخطيط والحوكمة',
        };
    }
}
