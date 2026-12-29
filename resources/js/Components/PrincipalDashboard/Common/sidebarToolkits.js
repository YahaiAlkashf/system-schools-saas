export const STAFF_LINKS = [
  { href: '/principal/staff/vice-principals', labelKey: 'nav.vice_principals', label: 'الوكلاء', icon: 'badge', toolkitKey: null },
  { href: '/principal/staff/counselors', labelKey: 'nav.counselors', label: 'المرشدون الطلابيون', icon: 'support_agent', toolkitKey: null },
  { href: '/principal/staff/admin-staff', labelKey: 'nav.admin_staff', label: 'الإداريون', icon: 'admin_panel_settings', toolkitKey: null },
  { href: '/principal/staff/teachers', labelKey: 'nav.teachers', label: 'المعلمون', icon: 'school', toolkitKey: 'smart_teacher' },
  { href: '/principal/staff/students', labelKey: 'nav.students', label: 'الطلاب', icon: 'groups', toolkitKey: 'student_affairs' },
];

export const TOOLKIT_GROUPS = [
  // القسم الأول: الحقائب الإدارية والقيادية (01–05)
  {
    key: 'leadership',
    code: '01',
    labelKey: 'toolkit.leadership',
    label: 'القيادة والإدارة المدرسية',
    icon: 'workspace_premium',
    links: [
      { href: '/principal/daily-operations', labelKey: 'link.daily_operations', label: 'غرفة العمليات اليومية والحاكم AI', icon: 'speed' },
      { href: '/principal/planning-governance/operational-plan', labelKey: 'link.operational_plan', label: 'الخطة التشغيلية', icon: 'event_available' },
      { href: '/principal/planning-governance/councils-committees', labelKey: 'link.councils_committees', label: 'المجالس واللجان', icon: 'diversity_3' },
      { href: '/principal/planning-governance/circulars-regulations', labelKey: 'link.circulars_regulations', label: 'التعاميم واللوائح', icon: 'gavel' },
      { href: '/principal/task-assignments', labelKey: 'link.task_assignments', label: 'توزيع المهام والتكاليف', icon: 'assignment' },
      { href: '/principal/meetings-room', labelKey: 'link.meetings_room', label: 'غرفة الاجتماعات الافتراضية', icon: 'video_call' },
      { href: '/principal/planning-governance/meetings-quality', labelKey: 'link.meetings_quality', label: 'المحاضر والتقويم الذاتي', icon: 'verified' },
      { href: '/principal/platforms-hub', labelKey: 'link.platforms_hub', label: 'المنصات الرسمية ومختبر 2030', icon: 'public' },
    ],
  },
  {
    key: 'educational_affairs',
    code: '02',
    labelKey: 'toolkit.educational_affairs',
    label: 'الشؤون التعليمية',
    icon: 'school',
    links: [
      { href: '/principal/timetable', labelKey: 'link.timetable', label: 'الجدول المدرسي والانتظار', icon: 'table_chart' },
      { href: '/principal/curriculum-portal', labelKey: 'link.curriculum_portal', label: 'بوابة المناهج والخطط الفصلية', icon: 'menu_book' },
      { href: '/principal/human-resources/performance-visits', labelKey: 'link.performance_visits', label: 'الأداء والزيارات الصفية', icon: 'co_present' },
      { href: '/principal/human-resources/training-plc', labelKey: 'link.training_plc', label: 'التدريب ومجتمعات التعلم', icon: 'groups_2' },
      { href: '/principal/teaching-learning/timetable-waiting', labelKey: 'link.timetable_forms', label: 'نماذج الجدول والانتظار', icon: 'calendar_month' },
      { href: '/principal/teaching-learning/curriculum-resources', labelKey: 'link.curriculum_forms', label: 'نماذج الخطط والمصادر', icon: 'science' },
    ],
  },
  {
    key: 'student_affairs',
    code: '03',
    labelKey: 'toolkit.student_affairs',
    label: 'شؤون الطلاب',
    icon: 'groups',
    links: [
      { href: '/principal/student-affairs/behavior-attendance', labelKey: 'link.behavior_attendance', label: 'السلوك والمواظبة والانضباط', icon: 'gavel' },
    ],
  },
  {
    key: 'counseling_guidance',
    code: '04',
    labelKey: 'toolkit.counseling_guidance',
    label: 'التوجيه والإرشاد الطلابي',
    icon: 'support_agent',
    links: [
      { href: '/principal/early-warning', labelKey: 'link.early_warning', label: 'نظام نَبِّهْ للإنذار المبكر', icon: 'warning' },
      { href: '/principal/student-affairs/guidance-care', labelKey: 'link.guidance_care', label: 'نماذج التوجيه والرعاية', icon: 'medical_services' },
    ],
  },
  {
    key: 'exams_assessment',
    code: '05',
    labelKey: 'toolkit.exams_assessment',
    label: 'الاختبارات والتقويم',
    icon: 'quiz',
    links: [
      { href: '/principal/smart-exams', labelKey: 'link.smart_exams', label: 'الاختبارات والتصحيح الذكي', icon: 'quiz' },
      { href: '/principal/exam-control', labelKey: 'link.exam_control', label: 'مركز الكنترول (110 نموذجاً)', icon: 'fact_check' },
      { href: '/principal/qudurat-academy', labelKey: 'link.qudurat_academy', label: 'أكاديمية القدرات والتحصيلي', icon: 'workspace_premium' },
      { href: '/principal/teaching-learning/achievement-exams', labelKey: 'link.achievement_forms', label: 'نماذج الاختبارات والتحصيل', icon: 'analytics' },
    ],
  },

  // القسم الثاني: الحقائب الطلابية والصحية والوقائية (06–08)
  {
    key: 'activities_media',
    code: '06',
    labelKey: 'toolkit.activities_media',
    label: 'النشاط الطلابي والإعلام',
    icon: 'campaign',
    links: [
      { href: '/principal/student-affairs/activities', labelKey: 'link.activities', label: 'الأنشطة غير الصفية', icon: 'celebration' },
      { href: '/principal/ihsan', labelKey: 'link.ihsan', label: 'منصة إحسان المدرسية', icon: 'favorite' },
      { href: '/principal/radio', labelKey: 'link.radio', label: 'الإذاعة المدرسية الذكية', icon: 'campaign' },
      { href: '/principal/school-media', labelKey: 'link.school_media', label: 'الإعلام المدرسي والاتصال', icon: 'newspaper' },
    ],
  },
  {
    key: 'safety_security',
    code: '07',
    labelKey: 'toolkit.safety_security',
    label: 'الأمن والسلامة المدرسية',
    icon: 'fire_extinguisher',
    links: [
      { href: '/principal/finance-facilities/safety-emergency', labelKey: 'link.safety_emergency', label: 'الأمن والسلامة والطوارئ', icon: 'fire_extinguisher' },
    ],
  },
  {
    key: 'school_health',
    code: '08',
    labelKey: 'toolkit.school_health',
    label: 'الصحة المدرسية',
    icon: 'medical_services',
    links: [
      { href: '/principal/school-health', labelKey: 'link.school_health', label: 'العيادة والصحة المدرسية', icon: 'medical_services' },
    ],
  },

  // القسم الثالث: الحقائب الرقابية والتقويمية والتعليمية (09–12)
  {
    key: 'quality_evaluation',
    code: '09',
    labelKey: 'toolkit.quality_evaluation',
    label: 'الجودة والتقويم المدرسي',
    icon: 'verified',
    links: [
      { href: '/principal/excellence', labelKey: 'link.excellence', label: 'التميز المؤسسي والتقويم الذاتي', icon: 'workspace_premium' },
      { href: '/principal/evidence-matrix', labelKey: 'link.evidence_matrix', label: 'مصفوفة الشواهد و23 مؤشراً', icon: 'grid_on' },
    ],
  },
  {
    key: 'smart_teacher',
    code: '10',
    labelKey: 'toolkit.smart_teacher',
    label: 'المعلم والتعليم والتعلم',
    icon: 'co_present',
    links: [
      { href: '/principal/professional-bag', labelKey: 'link.professional_bag', label: 'حقيبة بداية العام والتطوير', icon: 'work_history' },
      { href: '/principal/training-hall', labelKey: 'link.training_hall', label: 'قاعة التدريب الإلكتروني', icon: 'cast_for_education' },
    ],
  },
  {
    key: 'labs_digital_library',
    code: '11',
    labelKey: 'toolkit.labs_digital_library',
    label: 'مصادر التعلم والتقنيات',
    icon: 'science',
    links: [
      { href: '/principal/labs-resources', labelKey: 'link.labs_resources', label: 'حجز المعامل ومصادر التعلم', icon: 'science' },
      { href: '/principal/digital-library', labelKey: 'link.digital_library', label: 'المكتبة الرقمية ومستودع المعرفة', icon: 'local_library' },
      { href: '/principal/specialized-labs', labelKey: 'link.specialized_labs', label: 'المختبرات التخصصية (IELTS/علمي)', icon: 'biotech' },
    ],
  },
  {
    key: 'special_ed_gifted',
    code: '12',
    labelKey: 'toolkit.special_ed_gifted',
    label: 'التربية الخاصة والموهوبين',
    icon: 'volunteer_activism',
    links: [
      { href: '/principal/student-care', labelKey: 'link.student_care', label: 'الدمج IEP والموهوبون والتطوع', icon: 'volunteer_activism' },
    ],
  },

  // القسم الرابع: الحقائب الإدارية والتشغيلية (13–14)
  {
    key: 'school_finance_facilities',
    code: '13',
    labelKey: 'toolkit.school_finance_facilities',
    label: 'الشؤون الإدارية والمالية',
    icon: 'payments',
    links: [
      { href: '/principal/finance/operations', labelKey: 'link.finance_operations', label: 'الميزانية والعمليات المالية', icon: 'payments' },
      { href: '/principal/school-fund-axes', labelKey: 'link.school_fund_axes', label: 'الصندوق المدرسي (17 محوراً)', icon: 'account_balance' },
      { href: '/principal/finance/assets', labelKey: 'link.school_assets', label: 'جرد الأصول والعُهد (QR)', icon: 'qr_code_2' },
      { href: '/principal/finance-facilities/budget-custody', labelKey: 'link.budget_custody', label: 'نماذج الميزانية والعهد', icon: 'account_balance_wallet' },
      { href: '/principal/hr-payroll', labelKey: 'link.hr_payroll', label: 'الموارد البشرية والمسيرات', icon: 'request_quote', hideForGovernment: true },
      { href: '/principal/human-resources/staff-affairs', labelKey: 'link.staff_affairs', label: 'التشكيلات وشؤون الموظفين', icon: 'badge' },
      { href: '/principal/custom-forms', labelKey: 'link.custom_forms', label: 'المسودات المخصصة', icon: 'post_add' },
    ],
  },
  {
    key: 'school_environment',
    code: '14',
    labelKey: 'toolkit.school_environment',
    label: 'البيئة المدرسية والخدمات',
    icon: 'storefront',
    links: [
      { href: '/principal/finance-facilities/building-maintenance', labelKey: 'link.building_maintenance', label: 'الصيانة وجاهزية المبنى', icon: 'build' },
      { href: '/principal/finance-facilities/canteen', labelKey: 'link.canteen', label: 'المقصف المدرسي', icon: 'storefront' },
    ],
  },

  // القسم الخامس: حقائب مِدراك التخصصية الإضافية (15–17)
  {
    key: 'vocational_early_childhood',
    code: '15',
    labelKey: 'toolkit.vocational_early_childhood',
    label: 'الطفولة المبكرة والمهني',
    icon: 'child_care',
    links: [
      { href: '/principal/early-childhood', labelKey: 'link.early_childhood', label: 'مختبر الطفولة المبكرة الحسي', icon: 'child_care' },
    ],
  },
  {
    key: 'student_family_portal',
    code: '16',
    labelKey: 'toolkit.student_family_portal',
    label: 'الطالب الذكي والأسرة',
    icon: 'family_restroom',
    links: [
      { href: '/principal/family-irtiqaa', labelKey: 'link.family_irtiqaa', label: 'المستشار الأسري «ارتقاء»', icon: 'family_restroom' },
      { href: '/principal/student-affairs/community-partnership', labelKey: 'link.community_partnership', label: 'شراكة الأسرة والمجتمع', icon: 'diversity_1' },
      { href: '/principal/whatsapp', labelKey: 'link.whatsapp', label: 'واتساب المدرسة (QR)', icon: 'qr_code_scanner' },
    ],
  },
  {
    key: 'intellectual_awareness',
    code: '17',
    labelKey: 'toolkit.intellectual_awareness',
    label: 'حقيبة مِدراك للوعي الفكري',
    icon: 'psychology',
    links: [
      { href: '/principal/intellectual-awareness', labelKey: 'link.intellectual_awareness', label: 'مركز الوعي الفكري المؤتمت', icon: 'psychology' },
    ],
  },
];
