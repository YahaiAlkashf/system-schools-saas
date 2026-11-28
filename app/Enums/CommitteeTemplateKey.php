<?php

namespace App\Enums;

enum CommitteeTemplateKey: string
{
    case SCHOOL_FUND_TEAM = 'school_fund_team';
    case EXCELLENCE_COMMITTEE = 'excellence_committee';
    case ACADEMIC_ACHIEVEMENT_COMMITTEE = 'academic_achievement_committee';
    case STUDENT_GUIDANCE_COMMITTEE = 'student_guidance_committee';
    case ADMINISTRATIVE_COMMITTEE = 'administrative_committee';
    case SCHOOL_SAFETY_EMERGENCY_COMMITTEE = 'school_safety_emergency_committee';
    case SELF_EVALUATION_TEAM = 'self_evaluation_team';
    case SCHOOL_DISCIPLINE_COMMITTEE = 'school_discipline_committee';
    case SPECIAL_EDUCATION_TEAM = 'special_education_team';
    case SECURITY_SAFETY_FACILITIES_TEAM = 'security_safety_facilities_team';

    public function label(): string
    {
        return match ($this) {
            self::SCHOOL_FUND_TEAM => 'فريق الصندوق المدرسي',
            self::EXCELLENCE_COMMITTEE => 'لجنة التميز',
            self::ACADEMIC_ACHIEVEMENT_COMMITTEE => 'لجنة التحصيل الدراسي',
            self::STUDENT_GUIDANCE_COMMITTEE => 'لجنة التوجيه والإرشاد',
            self::ADMINISTRATIVE_COMMITTEE => 'اللجنة الإدارية',
            self::SCHOOL_SAFETY_EMERGENCY_COMMITTEE => 'لجنة السلامة المدرسية والطوارئ',
            self::SELF_EVALUATION_TEAM => 'فريق التقويم الذاتي',
            self::SCHOOL_DISCIPLINE_COMMITTEE => 'لجنة الانضباط المدرسي',
            self::SPECIAL_EDUCATION_TEAM => 'فريق عمل التربية الخاصة (ذوي الإعاقة)',
            self::SECURITY_SAFETY_FACILITIES_TEAM => 'فريق الأمن والسلامة والمرافق',
        };
    }
}
