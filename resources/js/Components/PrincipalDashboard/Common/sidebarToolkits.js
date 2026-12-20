export const STAFF_LINKS = [
  { href: '/principal/staff/vice-principals', label: 'الوكلاء', icon: 'badge', toolkitKey: null },
  { href: '/principal/staff/counselors', label: 'المرشدون الطلابيون', icon: 'support_agent', toolkitKey: null },
  { href: '/principal/staff/admin-staff', label: 'الإداريون', icon: 'admin_panel_settings', toolkitKey: null },
  { href: '/principal/staff/teachers', label: 'المعلمون', icon: 'school', toolkitKey: 'smart_teacher' },
  { href: '/principal/staff/students', label: 'الطلاب', icon: 'groups', toolkitKey: 'student_affairs' },
];

export const TOOLKIT_GROUPS = [
  {
    key: 'leadership',
    label: 'القيادة المدرسية',
    icon: 'workspace_premium',
    links: [
      { href: '/principal/excellence', label: 'التميز المؤسسي والتقويم الذاتي', icon: 'workspace_premium' },
      { href: '/principal/evidence-matrix', label: 'مصفوفة الشواهد و23 مؤشراً', icon: 'grid_on' },
      { href: '/principal/platforms-hub', label: 'المنصات الرسمية ومختبر 2030', icon: 'public' },
      { href: '/principal/meetings-room', label: 'غرفة الاجتماعات الافتراضية', icon: 'video_call' },
      { href: '/principal/planning-governance/operational-plan', label: 'الخطة التشغيلية', icon: 'event_available' },
      { href: '/principal/planning-governance/councils-committees', label: 'المجالس واللجان', icon: 'diversity_3' },
      { href: '/principal/planning-governance/circulars-regulations', label: 'التعاميم واللوائح', icon: 'gavel' },
      { href: '/principal/planning-governance/meetings-quality', label: 'المحاضر والتقويم الذاتي', icon: 'verified' },
    ],
  },
  {
    key: 'educational_affairs',
    label: 'الشؤون التعليمية',
    icon: 'school',
    links: [
      { href: '/principal/timetable', label: 'الجدول المدرسي والانتظار', icon: 'table_chart' },
      { href: '/principal/curriculum-portal', label: 'بوابة المناهج والخطط الفصلية', icon: 'menu_book' },
      { href: '/principal/smart-exams', label: 'الاختبارات والتصحيح الذكي', icon: 'quiz' },
      { href: '/principal/qudurat-academy', label: 'أكاديمية القدرات والتحصيلي', icon: 'workspace_premium' },
      { href: '/principal/teaching-learning/timetable-waiting', label: 'نماذج الجدول والانتظار', icon: 'calendar_month' },
      { href: '/principal/teaching-learning/curriculum-resources', label: 'نماذج الخطط والمصادر', icon: 'science' },
      { href: '/principal/teaching-learning/achievement-exams', label: 'نماذج الاختبارات والتحصيل', icon: 'analytics' },
    ],
  },
  {
    key: 'student_affairs',
    label: 'شؤون الطلاب',
    icon: 'groups',
    links: [
      { href: '/principal/daily-operations', label: 'غرفة العمليات اليومية والحاكم AI', icon: 'speed' },
      { href: '/principal/student-affairs/behavior-attendance', label: 'السلوك والمواظبة والانضباط', icon: 'gavel' },
      { href: '/principal/student-affairs/guidance-care', label: 'التوجيه والرعاية الصحية', icon: 'medical_services' },
      { href: '/principal/student-affairs/activities', label: 'الأنشطة غير الصفية', icon: 'celebration' },
      { href: '/principal/student-affairs/community-partnership', label: 'شراكة الأسرة والمجتمع', icon: 'diversity_1' },
    ],
  },
  {
    key: 'school_finance_facilities',
    label: 'الشؤون المدرسية والمالية',
    icon: 'payments',
    links: [
      { href: '/principal/finance/operations', label: 'الميزانية والعمليات المالية', icon: 'payments' },
      { href: '/principal/school-fund-axes', label: 'الصندوق المدرسي (17 محوراً)', icon: 'account_balance' },
      { href: '/principal/finance/assets', label: 'جرد الأصول والعُهد (QR)', icon: 'qr_code_2' },
      { href: '/principal/finance-facilities/budget-custody', label: 'نماذج الميزانية والعهد', icon: 'account_balance_wallet' },
      { href: '/principal/finance-facilities/building-maintenance', label: 'الصيانة وجاهزية المبنى', icon: 'build' },
      { href: '/principal/finance-facilities/safety-emergency', label: 'الأمن والسلامة والطوارئ', icon: 'fire_extinguisher' },
      { href: '/principal/finance-facilities/canteen', label: 'المقصف المدرسي', icon: 'storefront' },
    ],
  },
  {
    key: 'counseling_guidance',
    label: 'التوجيه الطلابي (نَبِّهْ)',
    icon: 'support_agent',
    links: [
      { href: '/principal/early-warning', label: 'نظام نَبِّهْ للإنذار المبكر', icon: 'warning' },
    ],
  },
  {
    key: 'activities_media',
    label: 'النشاط الطلابي والإعلام',
    icon: 'campaign',
    links: [
      { href: '/principal/school-media', label: 'الإعلام المدرسي والاتصال', icon: 'newspaper' },
      { href: '/principal/radio', label: 'الإذاعة المدرسية الذكية', icon: 'campaign' },
    ],
  },
  {
    key: 'smart_teacher',
    label: 'المعلم الذكي والموارد البشرية',
    icon: 'co_present',
    links: [
      { href: '/principal/professional-bag', label: 'حقيبة بداية العام والتطوير', icon: 'work_history' },
      { href: '/principal/hr-payroll', label: 'الموارد البشرية والمسيرات', icon: 'request_quote' },
      { href: '/principal/training-hall', label: 'قاعة التدريب الإلكتروني', icon: 'cast_for_education' },
      { href: '/principal/human-resources/performance-visits', label: 'الأداء والزيارات الصفية', icon: 'co_present' },
      { href: '/principal/human-resources/training-plc', label: 'التدريب ومجتمعات التعلم', icon: 'groups_2' },
      { href: '/principal/human-resources/staff-affairs', label: 'التشكيلات وشؤون الموظفين', icon: 'badge' },
    ],
  },
  {
    key: 'labs_digital_library',
    label: 'المختبرات ومصادر التعلم',
    icon: 'science',
    links: [
      { href: '/principal/labs-resources', label: 'حجز المعامل ومصادر التعلم', icon: 'science' },
      { href: '/principal/digital-library', label: 'المكتبة الرقمية ومستودع المعرفة', icon: 'local_library' },
      { href: '/principal/specialized-labs', label: 'المختبرات التخصصية (IELTS/علمي)', icon: 'biotech' },
    ],
  },
  {
    key: 'special_ed_gifted',
    label: 'التربية الخاصة والموهوبين',
    icon: 'volunteer_activism',
    links: [
      { href: '/principal/student-care', label: 'التطوع 40س والعيادة والدمج IEP', icon: 'volunteer_activism' },
      { href: '/principal/ihsan', label: 'منصة إحسان المدرسية', icon: 'favorite' },
    ],
  },
  {
    key: 'admin_services',
    label: 'الهيئة الإدارية والخدمات',
    icon: 'admin_panel_settings',
    links: [
      { href: '/principal/task-assignments', label: 'توزيع المهام والتكاليف', icon: 'assignment' },
      { href: '/principal/custom-forms', label: 'المسودات المخصصة', icon: 'post_add' },
    ],
  },
  {
    key: 'vocational_early_childhood',
    label: 'الطفولة المبكرة والمهني',
    icon: 'child_care',
    links: [
      { href: '/principal/early-childhood', label: 'مختبر الطفولة المبكرة الحسي', icon: 'child_care' },
    ],
  },
  {
    key: 'student_family_portal',
    label: 'الطالب الذكي والأسرة',
    icon: 'family_restroom',
    links: [
      { href: '/principal/family-irtiqaa', label: 'المستشار الأسري «ارتقاء»', icon: 'family_restroom' },
      { href: '/principal/whatsapp', label: 'واتساب المدرسة (QR)', icon: 'qr_code_scanner' },
    ],
  },
];
