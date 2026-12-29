<?php

namespace App\Enums;

enum SchoolToolkitKey: string
{
    // القسم الأول: الحقائب الإدارية والقيادية (01–05)
    case LEADERSHIP = 'leadership';
    case EDUCATIONAL_AFFAIRS = 'educational_affairs';
    case STUDENT_AFFAIRS = 'student_affairs';
    case COUNSELING_GUIDANCE = 'counseling_guidance';
    case EXAMS_ASSESSMENT = 'exams_assessment';

    // القسم الثاني: الحقائب الطلابية والصحية والوقائية (06–08)
    case ACTIVITIES_MEDIA = 'activities_media';
    case SAFETY_SECURITY = 'safety_security';
    case SCHOOL_HEALTH = 'school_health';

    // القسم الثالث: الحقائب الرقابية والتقويمية والتعليمية (09–12)
    case QUALITY_EVALUATION = 'quality_evaluation';
    case SMART_TEACHER = 'smart_teacher';
    case LABS_DIGITAL_LIBRARY = 'labs_digital_library';
    case SPECIAL_ED_GIFTED = 'special_ed_gifted';

    // القسم الرابع: الحقائب الإدارية والتشغيلية (13–14)
    case SCHOOL_FINANCE_FACILITIES = 'school_finance_facilities';
    case SCHOOL_ENVIRONMENT = 'school_environment';

    // القسم الخامس: حقائب مِدراك التخصصية الإضافية (15–17)
    case VOCATIONAL_EARLY_CHILDHOOD = 'vocational_early_childhood';
    case STUDENT_FAMILY_PORTAL = 'student_family_portal';
    case INTELLECTUAL_AWARENESS = 'intellectual_awareness';

    public function officialCode(): string
    {
        return match ($this) {
            self::LEADERSHIP => '01',
            self::EDUCATIONAL_AFFAIRS => '02',
            self::STUDENT_AFFAIRS => '03',
            self::COUNSELING_GUIDANCE => '04',
            self::EXAMS_ASSESSMENT => '05',
            self::ACTIVITIES_MEDIA => '06',
            self::SAFETY_SECURITY => '07',
            self::SCHOOL_HEALTH => '08',
            self::QUALITY_EVALUATION => '09',
            self::SMART_TEACHER => '10',
            self::LABS_DIGITAL_LIBRARY => '11',
            self::SPECIAL_ED_GIFTED => '12',
            self::SCHOOL_FINANCE_FACILITIES => '13',
            self::SCHOOL_ENVIRONMENT => '14',
            self::VOCATIONAL_EARLY_CHILDHOOD => '15',
            self::STUDENT_FAMILY_PORTAL => '16',
            self::INTELLECTUAL_AWARENESS => '17',
        };
    }

    public function section(): string
    {
        return match ($this) {
            self::LEADERSHIP,
            self::EDUCATIONAL_AFFAIRS,
            self::STUDENT_AFFAIRS,
            self::COUNSELING_GUIDANCE,
            self::EXAMS_ASSESSMENT => 'S1',

            self::ACTIVITIES_MEDIA,
            self::SAFETY_SECURITY,
            self::SCHOOL_HEALTH => 'S2',

            self::QUALITY_EVALUATION,
            self::SMART_TEACHER,
            self::LABS_DIGITAL_LIBRARY,
            self::SPECIAL_ED_GIFTED => 'S3',

            self::SCHOOL_FINANCE_FACILITIES,
            self::SCHOOL_ENVIRONMENT => 'S4',

            self::VOCATIONAL_EARLY_CHILDHOOD,
            self::STUDENT_FAMILY_PORTAL,
            self::INTELLECTUAL_AWARENESS => 'S5',
        };
    }

    public function sectionLabel(): string
    {
        return match ($this->section()) {
            'S1' => 'القسم الأول: الحقائب الإدارية والقيادية (01–05)',
            'S2' => 'القسم الثاني: الحقائب الطلابية والصحية والوقائية (06–08)',
            'S3' => 'القسم الثالث: الحقائب الرقابية والتقويمية والتعليمية (09–12)',
            'S4' => 'القسم الرابع: الحقائب الإدارية والتشغيلية (13–14)',
            default => 'القسم الخامس: حقائب مِدراك التخصصية (15–17)',
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'حقيبة القيادة والإدارة المدرسية',
            self::EDUCATIONAL_AFFAIRS => 'حقيبة الشؤون التعليمية',
            self::STUDENT_AFFAIRS => 'حقيبة شؤون الطلاب',
            self::COUNSELING_GUIDANCE => 'حقيبة التوجيه والإرشاد الطلابي',
            self::EXAMS_ASSESSMENT => 'حقيبة الاختبارات والتقويم',
            self::ACTIVITIES_MEDIA => 'حقيبة النشاط الطلابي والإعلام',
            self::SAFETY_SECURITY => 'حقيبة الأمن والسلامة المدرسية',
            self::SCHOOL_HEALTH => 'حقيبة الصحة المدرسية',
            self::QUALITY_EVALUATION => 'حقيبة الجودة والتقويم المدرسي',
            self::SMART_TEACHER => 'حقيبة المعلم والتعليم والتعلم',
            self::LABS_DIGITAL_LIBRARY => 'حقيبة مصادر التعلم والتقنيات',
            self::SPECIAL_ED_GIFTED => 'حقيبة التربية الخاصة والموهوبين',
            self::SCHOOL_FINANCE_FACILITIES => 'حقيبة الشؤون الإدارية والمالية',
            self::SCHOOL_ENVIRONMENT => 'حقيبة البيئة المدرسية والخدمات',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'حقيبة التعليم المهني والطفولة المبكرة',
            self::STUDENT_FAMILY_PORTAL => 'حقيبة الطالب الذكي والأسرة',
            self::INTELLECTUAL_AWARENESS => 'حقيبة مِدراك للوعي الفكري',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'التخطيط التشغيلي، اللجان والمجالس، التعاميم، الاجتماعات، غرفة العمليات اليومية، وتوزيع المهام.',
            self::EDUCATIONAL_AFFAIRS => 'الجدول المدرسي وحصص الانتظار، المناهج والخطط الفصلية، الزيارات الصفية، ومجتمعات التعلم PLC.',
            self::STUDENT_AFFAIRS => 'القبول والتسجيل، السلوك والمواظبة، الغياب والتأخر الصباحي، الاستئذان، والانضباط المدرسي.',
            self::COUNSELING_GUIDANCE => 'الحالات الإرشادية السرية، نظام نَبِّهْ للإنذار المبكر، تعديل السلوك، واستقبال الطلاب.',
            self::EXAMS_ASSESSMENT => 'الاختبارات والتصحيح الذكي، أكاديمية القدرات والتحصيلي، لجان الكنترول، وتحليل النتائج.',
            self::ACTIVITIES_MEDIA => 'الأنشطة غير الصفية، التطوع 40 ساعة، منصة إحسان المدرسية، الإذاعة الذكية، والإعلام المدرسي.',
            self::SAFETY_SECURITY => 'خطط الإخلاء والطوارئ، الإبلاغ عن الحوادث، النقل المدرسي والانصراف، وسجل الزوار.',
            self::SCHOOL_HEALTH => 'العيادة المدرسية، الحالات الصحية الطارئة والمزمنة والمعدية، والنماذج الوزارية للموجه الصحي.',
            self::QUALITY_EVALUATION => 'التميز المؤسسي والتقويم الذاتي ETEC، مصفوفة الشواهد و23 مؤشراً مبتكراً، وخطط التحسين.',
            self::SMART_TEACHER => 'حقيبة بداية العام والتطوير المهني، قاعة التدريب الإلكتروني، وأدوات المعلم التعليمية.',
            self::LABS_DIGITAL_LIBRARY => 'حجز المعامل ومصادر التعلم، المكتبة الرقمية، والمختبرات التخصصية (IELTS/علمي).',
            self::SPECIAL_ED_GIFTED => 'الدمج والخطط التربوية الفردية (IEP)، صعوبات التعلم، ذوو الإعاقة، ورعاية الموهوبين.',
            self::SCHOOL_FINANCE_FACILITIES => 'الميزانية والصندوق المدرسي (17 محوراً)، الأصول QR، شؤون الموظفين والرواتب، الصادر والوارد، والتذاكر.',
            self::SCHOOL_ENVIRONMENT => 'صيانة المبنى وجاهزيته، النظافة والمرافق، المقصف المدرسي والتغذية، والبيئة المدرسية.',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'مختبر الطفولة المبكرة والتهيئة الحسية، ومسارات التعليم المهني والتقني.',
            self::STUDENT_FAMILY_PORTAL => 'بوابة الطالب التفاعلية، بطاقات التقدم الأسري «ارتقاء»، الشراكة المجتمعية، وواتساب المدرسة.',
            self::INTELLECTUAL_AWARENESS => 'الخطة السنوية (36 أسبوعاً)، بنك 20 سيناريو، 100 نشرة أسبوعية، الاستبيانات، الأزمات الإعلامية، والأرشيف السري.',
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::LEADERSHIP => 'workspace_premium',
            self::EDUCATIONAL_AFFAIRS => 'school',
            self::STUDENT_AFFAIRS => 'groups',
            self::COUNSELING_GUIDANCE => 'support_agent',
            self::EXAMS_ASSESSMENT => 'quiz',
            self::ACTIVITIES_MEDIA => 'campaign',
            self::SAFETY_SECURITY => 'fire_extinguisher',
            self::SCHOOL_HEALTH => 'medical_services',
            self::QUALITY_EVALUATION => 'verified',
            self::SMART_TEACHER => 'co_present',
            self::LABS_DIGITAL_LIBRARY => 'science',
            self::SPECIAL_ED_GIFTED => 'volunteer_activism',
            self::SCHOOL_FINANCE_FACILITIES => 'payments',
            self::SCHOOL_ENVIRONMENT => 'storefront',
            self::VOCATIONAL_EARLY_CHILDHOOD => 'child_care',
            self::STUDENT_FAMILY_PORTAL => 'family_restroom',
            self::INTELLECTUAL_AWARENESS => 'psychology',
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
            self::COUNSELING_GUIDANCE => [UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::EXAMS_ASSESSMENT => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value],
            self::ACTIVITIES_MEDIA => [UserRole::VICE_PRINCIPAL->value, UserRole::COUNSELOR->value, UserRole::TEACHER->value],
            self::SAFETY_SECURITY => [UserRole::VICE_PRINCIPAL->value, UserRole::ADMIN_STAFF->value],
            self::SCHOOL_HEALTH => [UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::QUALITY_EVALUATION => [UserRole::VICE_PRINCIPAL->value],
            self::SMART_TEACHER => [UserRole::TEACHER->value, UserRole::VICE_PRINCIPAL->value],
            self::LABS_DIGITAL_LIBRARY => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value, UserRole::STUDENT->value],
            self::SPECIAL_ED_GIFTED => [UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::SCHOOL_FINANCE_FACILITIES => [UserRole::ADMIN_STAFF->value, UserRole::VICE_PRINCIPAL->value],
            self::SCHOOL_ENVIRONMENT => [UserRole::VICE_PRINCIPAL->value, UserRole::ADMIN_STAFF->value],
            self::VOCATIONAL_EARLY_CHILDHOOD => [UserRole::VICE_PRINCIPAL->value, UserRole::TEACHER->value],
            self::STUDENT_FAMILY_PORTAL => [UserRole::STUDENT->value, UserRole::COUNSELOR->value, UserRole::VICE_PRINCIPAL->value],
            self::INTELLECTUAL_AWARENESS => [UserRole::VICE_PRINCIPAL->value, UserRole::COUNSELOR->value],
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
                'principal/meetings-room',
                'principal/platforms-hub',
                'principal/planning-governance',
                'principal/approvals',
                'principal/daily-operations',
                'principal/task-assignments',
                'vice-principal/approvals',
                'vice-principal/plans-programs',
            ],
            self::EDUCATIONAL_AFFAIRS => [
                'principal/timetable',
                'principal/curriculum-portal',
                'principal/teaching-learning/timetable-waiting',
                'principal/teaching-learning/curriculum-resources',
                'principal/human-resources/performance-visits',
                'principal/human-resources/training-plc',
                'vice-principal/timetable',
                'vice-principal/academic/supervision',
            ],
            self::STUDENT_AFFAIRS => [
                'principal/student-affairs/behavior-attendance',
                'principal/staff/students',
                'vice-principal/staff/students',
                'vice-principal/student-affairs/behavior-permissions',
                'counselor/students',
                'admin-staff/directory/students',
                'admin-staff/forms/student-admission',
            ],
            self::COUNSELING_GUIDANCE => [
                'principal/early-warning',
                'principal/student-affairs/guidance-care',
                'counselor/cases',
                'counselor/student-intake',
                'counselor/forms',
                'counselor/care',
                'counselor/guidance',
                'counselor/support/programs-reports',
            ],
            self::EXAMS_ASSESSMENT => [
                'principal/smart-exams',
                'principal/exam-control',
                'principal/qudurat-academy',
                'principal/teaching-learning/achievement-exams',
                'vice-principal/academic/exams',
            ],
            self::ACTIVITIES_MEDIA => [
                'principal/school-media',
                'principal/radio',
                'principal/student-affairs/activities',
                'principal/ihsan',
                'vice-principal/student-affairs/activities-guidance',
            ],
            self::SAFETY_SECURITY => [
                'principal/finance-facilities/safety-emergency',
            ],
            self::SCHOOL_HEALTH => [
                'principal/school-health',
            ],
            self::QUALITY_EVALUATION => [
                'principal/excellence',
                'principal/evidence-matrix',
            ],
            self::SMART_TEACHER => [
                'principal/professional-bag',
                'principal/training-hall',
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
                'counselor/support/academic-gifted',
            ],
            self::SCHOOL_FINANCE_FACILITIES => [
                'principal/finance',
                'principal/school-fund-axes',
                'principal/finance-facilities/budget-custody',
                'principal/hr-payroll',
                'principal/human-resources/staff-affairs',
                'principal/custom-forms',
                'vice-principal/school-affairs/attendance-inquiries',
                'admin-staff/tickets',
                'admin-staff/operational-plan',
                'admin-staff/forms',
                'admin-staff/approvals',
            ],
            self::SCHOOL_ENVIRONMENT => [
                'principal/finance-facilities/building-maintenance',
                'principal/finance-facilities/canteen',
                'vice-principal/school-affairs/custody-facilities',
            ],
            self::VOCATIONAL_EARLY_CHILDHOOD => [
                'principal/early-childhood',
            ],
            self::STUDENT_FAMILY_PORTAL => [
                'principal/family-irtiqaa',
                'principal/whatsapp',
                'principal/student-affairs/community-partnership',
                'student/qudurat',
            ],
            self::INTELLECTUAL_AWARENESS => [
                'principal/intellectual-awareness',
            ],
        };
    }
}
