<?php

namespace App\Enums;

enum SchoolToolkitKey: string
{
    case LEADERSHIP = 'leadership';
    case EDUCATIONAL_AFFAIRS = 'educational_affairs';
    case STUDENT_AFFAIRS = 'student_affairs';
    case SCHOOL_FINANCE_FACILITIES = 'school_finance_facilities';
    case COUNSELING_GUIDANCE = 'counseling_guidance';
    case ACTIVITIES_MEDIA = 'activities_media';
    case SMART_TEACHER = 'smart_teacher';
    case LABS_DIGITAL_LIBRARY = 'labs_digital_library';
    case SPECIAL_ED_GIFTED = 'special_ed_gifted';
    case ADMIN_SERVICES = 'admin_services';
    case VOCATIONAL_EARLY_CHILDHOOD = 'vocational_early_childhood';
    case STUDENT_FAMILY_PORTAL = 'student_family_portal';

    public function label(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'حقيبة القيادة المدرسية',
            self::EDUCATIONAL_AFFAIRS => 'حقيبة الشؤون التعليمية',
            self::STUDENT_AFFAIRS => 'حقيبة شؤون الطلاب',
            self::SCHOOL_FINANCE_FACILITIES => 'حقيبة الشؤون المدرسية والمالية',
            self::COUNSELING_GUIDANCE => 'حقيبة التوجيه الطلابي',
            self::ACTIVITIES_MEDIA => 'حقيبة النشاط الطلابي والإعلام',
            self::SMART_TEACHER => 'حقيبة المعلم الذكي',
            self::LABS_DIGITAL_LIBRARY => 'حقيبة المختبرات ومصادر التعلم',
            self::SPECIAL_ED_GIFTED => 'حقيبة التربية الخاصة والموهوبين',
            self::ADMIN_SERVICES => 'حقيبة الهيئة الإدارية والخدمات',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'حقيبة التعليم المهني والطفولة المبكرة',
            self::STUDENT_FAMILY_PORTAL => 'حقيبة الطالب الذكي والأسرة',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'التخطيط التشغيلي، التميز المؤسسي ETEC، اللجان والمجالس، الاجتماعات، والاعتمادات.',
            self::EDUCATIONAL_AFFAIRS => 'الجدول المدرسي وحصص الانتظار، المناهج، الاختبارات الذكية، وأكاديمية القدرات والتحصيلي.',
            self::STUDENT_AFFAIRS => 'القبول والتسجيل، السلوك والمواظبة، الاستئذان، وشؤون الطلاب اليومية.',
            self::SCHOOL_FINANCE_FACILITIES => 'الصندوق المدرسي والميزانية، العُهد والأصول (QR)، الصيانة، السلامة، والمقصف.',
            self::COUNSELING_GUIDANCE => 'الحالات الفردية السرية، نظام نَبِّهْ للإنذار المبكر، واستقبال الطلاب.',
            self::ACTIVITIES_MEDIA => 'الإذاعة المدرسية الذكية، الإعلام المدرسي، التطوع 40 ساعة، والشراكة المجتمعية.',
            self::SMART_TEACHER => 'الموارد البشرية والرواتب، قاعة التدريب الإلكتروني، الأداء الوظيفي، والزيارات الصفية.',
            self::LABS_DIGITAL_LIBRARY => 'حجز المعامل ومصادر التعلم، المكتبة الرقمية، والمختبرات التخصصية (IELTS/علمي).',
            self::SPECIAL_ED_GIFTED => 'الدمج والخطط التربوية الفردية (IEP)، العيادة الصحية المدرسية، ورعاية الموهوبين.',
            self::ADMIN_SERVICES => 'الصادر والوارد، السجلات اليومية، التذاكر والمهام الإدارية، والسكرتارية.',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'مختبر الطفولة المبكرة والتهيئة الحسية، ومسارات التعليم المهني والتقني.',
            self::STUDENT_FAMILY_PORTAL => 'بوابة الطالب التفاعلية، بطاقات التقدم الأسري «ارتقاء»، وربط واتساب المدرسة.',
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'workspace_premium',
            self::EDUCATIONAL_AFFAIRS => 'school',
            self::STUDENT_AFFAIRS => 'groups',
            self::SCHOOL_FINANCE_FACILITIES => 'payments',
            self::COUNSELING_GUIDANCE => 'support_agent',
            self::ACTIVITIES_MEDIA => 'campaign',
            self::SMART_TEACHER => 'co_present',
            self::LABS_DIGITAL_LIBRARY => 'science',
            self::SPECIAL_ED_GIFTED => 'volunteer_activism',
            self::ADMIN_SERVICES => 'admin_panel_settings',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'child_care',
            self::STUDENT_FAMILY_PORTAL => 'family_restroom',
        };
    }

    /**
     * Roles that have access to this toolkit by default.
     *
     * @return list<string>
     */
    public function defaultRoles(): array
    {
        return match ($this) {
            self::LEADERSHIP => [UserRole::VICE_PRINCIPAL->value],
            self::EDUCATIONAL_AFFAIRS => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value],
            self::STUDENT_AFFAIRS => [UserRole::VICE_PRINCIPAL->value, UserRole::COUNSELOR->value, UserRole::ADMIN_STAFF->value],
            self::SCHOOL_FINANCE_FACILITIES => [UserRole::VICE_PRINCIPAL->value, UserRole::ADMIN_STAFF->value],
            self::COUNSELING_GUIDANCE => [UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::ACTIVITIES_MEDIA => [UserRole::VICE_PRINCIPAL->value, UserRole::COUNSELOR->value, UserRole::TEACHER->value],
            self::SMART_TEACHER => [UserRole::TEACHER->value, UserRole::VICE_PRINCIPAL->value],
            self::LABS_DIGITAL_LIBRARY => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value, UserRole::STUDENT->value],
            self::SPECIAL_ED_GIFTED => [UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::ADMIN_SERVICES => [UserRole::ADMIN_STAFF->value, UserRole::VICE_PRINCIPAL->value],
            self::VOCATIONAL_EARLY_CHILDHOOD => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value],
            self::STUDENT_FAMILY_PORTAL => [UserRole::STUDENT->value, UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
        };
    }

    /**
     * Route prefixes belonging to this toolkit across role portals.
     *
     * @return list<string>
     */
    public function routePrefixes(): array
    {
        return match ($this) {
            self::LEADERSHIP => [
                'principal/excellence',
                'principal/evidence-matrix',
                'principal/meetings-room',
                'principal/platforms-hub',
                'principal/planning-governance',
                'principal/approvals',
                'vice-principal/approvals',
                'vice-principal/plans-programs',
            ],
            self::EDUCATIONAL_AFFAIRS => [
                'principal/timetable',
                'principal/curriculum-portal',
                'principal/smart-exams',
                'principal/qudurat-academy',
                'principal/teaching-learning',
                'vice-principal/timetable',
                'vice-principal/academic',
            ],
            self::STUDENT_AFFAIRS => [
                'principal/daily-operations',
                'principal/student-affairs',
                'principal/staff/students',
                'vice-principal/staff/students',
                'vice-principal/student-affairs',
                'counselor/students',
                'admin-staff/directory/students',
                'admin-staff/forms/student-admission',
            ],
            self::SCHOOL_FINANCE_FACILITIES => [
                'principal/finance',
                'principal/school-fund-axes',
                'principal/finance-facilities',
                'vice-principal/school-affairs',
            ],
            self::COUNSELING_GUIDANCE => [
                'principal/early-warning',
                'counselor/cases',
                'counselor/student-intake',
                'counselor/forms',
                'counselor/care',
                'counselor/guidance',
                'counselor/support/programs-reports',
            ],
            self::ACTIVITIES_MEDIA => [
                'principal/school-media',
                'principal/radio',
            ],
            self::SMART_TEACHER => [
                'principal/professional-bag',
                'principal/hr-payroll',
                'principal/training-hall',
                'principal/human-resources',
                'principal/staff/teachers',
                'vice-principal/staff/teachers',
            ],
            self::LABS_DIGITAL_LIBRARY => [
                'principal/labs-resources',
                'principal/digital-library',
                'principal/specialized-labs',
                'vice-principal/labs-resources',
            ],
            self::SPECIAL_ED_GIFTED => [
                'principal/student-care',
                'principal/ihsan',
                'counselor/support/academic-gifted',
            ],
            self::ADMIN_SERVICES => [
                'principal/task-assignments',
                'principal/custom-forms',
                'admin-staff/tickets',
                'admin-staff/operational-plan',
                'admin-staff/forms',
                'admin-staff/approvals',
            ],
            self::VOCATIONAL_EARLY_CHILDHOOD => [
                'principal/early-childhood',
            ],
            self::STUDENT_FAMILY_PORTAL => [
                'principal/family-irtiqaa',
                'principal/whatsapp',
                'student/qudurat',
            ],
        };
    }
}
