// النماذج والسجلات الإرشادية للموجّه الطلابي (15 نموذجاً = 10 نماذج معتمدة + 5 نماذج إرشادية جديدة)

import {
  BEHAVIOR_ATTENDANCE_SCHEMAS,
  GUIDANCE_CARE_SCHEMAS,
} from '../../PrincipalDashboard/StudentAffairs/behaviorGuidanceSchemas';
import {
  ACHIEVEMENT_EXAMS_SCHEMAS,
} from '../../PrincipalDashboard/TeachingLearning/teachingLearningSchemas';
import {
  MEETINGS_QUALITY_SCHEMAS,
} from '../../PrincipalDashboard/PlanningGovernance/MeetingsQuality/meetingsQualitySchemas';

const EXISTING_POOL = [
  ...BEHAVIOR_ATTENDANCE_SCHEMAS,
  ...GUIDANCE_CARE_SCHEMAS,
  ...ACHIEVEMENT_EXAMS_SCHEMAS,
  ...MEETINGS_QUALITY_SCHEMAS,
];

const byKey = (key) => EXISTING_POOL.find((s) => s.key === key);

// ==================== 5 نماذج إرشادية جديدة للموجّه الطلابي ====================

export const CN_01_COUNSELING_SESSIONS_LOG = {
  key: 'cn_01_counseling_sessions_log',
  code: 'CN-01',
  title: 'سجل الجلسات الإرشادية الفردية والجماعية',
  subtitle: 'توثيق الجلسات الإرشادية المقدّمة للطلاب وموضوعاتها والتوصيات ومتابعة التحسّن بسرية تامة',
  icon: 'forum',
  isConfidential: true,
  subjectField: 'period_label',
  sections: [
    {
      id: 'header_info',
      title: 'أولاً: بيانات فترة السجل',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'period_label', label: 'الشهر / الأسبوع الدراسي', type: 'text', placeholder: 'مثال: شهر جمادى الأولى' },
        { name: 'counselor_name', label: 'الموجّه الطلابي', type: 'staff' },
        { name: 'individual_count', label: 'عدد الجلسات الفردية', type: 'number' },
        { name: 'group_count', label: 'عدد الجلسات الجماعية', type: 'number' },
      ],
    },
    {
      id: 'sessions_table',
      title: 'ثانياً: بيان الجلسات الإرشادية المنفّذة',
      type: 'table',
      columns: [
        { key: 'student_name', label: 'الطالب / المجموعة', type: 'student', width: '24%' },
        { key: 'grade_class', label: 'الصف / الفصل', type: 'text', width: '14%' },
        { key: 'session_type', label: 'نوع الجلسة', type: 'select', options: ['فردية', 'جماعية', 'لقاء ولي أمر', 'متابعة'], width: '16%' },
        { key: 'topic', label: 'موضوع الجلسة', type: 'text', width: '22%' },
        { key: 'recommendation', label: 'التوصية والمتابعة', type: 'text', width: '24%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'الموجّه الطلابي', key: 'counselor_sig', nameField: 'counselor_name' },
    { role: 'مدير المدرسة (للاطلاع والاعتماد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const CN_02_BEHAVIOR_MODIFICATION_PLAN = {
  key: 'cn_02_behavior_modification_plan',
  code: 'CN-02',
  title: 'خطة تعديل السلوك ومتابعة تحسّن الطالب',
  subtitle: 'بناء خطة سلوكية إجرائية محددة الأهداف والأساليب التربوية لتعديل سلوك غير مرغوب وتعزيز السلوك الإيجابي',
  icon: 'psychology',
  isConfidential: true,
  subjectField: 'student_name',
  sections: [
    {
      id: 'student_info',
      title: 'أولاً: بيانات الطالب والسلوك المستهدف',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب', type: 'student' },
        { name: 'grade_class', label: 'الصف / الفصل', type: 'text' },
        { name: 'target_behavior', label: 'السلوك المستهدف تعديله', type: 'text' },
        { name: 'baseline_freq', label: 'تكرار السلوك قبل الخطة', type: 'text', placeholder: 'مثال: 4 مرات أسبوعياً' },
        { name: 'plan_duration', label: 'مدة تنفيذ الخطة', type: 'text', placeholder: 'مثال: 4 أسابيع' },
        { name: 'strategy', label: 'أسلوب التعديل المستخدم', type: 'select', options: ['التعزيز الإيجابي ونظام النقاط', 'التعاقد السلوكي', 'النمذجة ولعب الأدوار', 'الإرشاد العقلاني والانفعالي', 'إشراك الأسرة'] },
      ],
    },
    {
      id: 'followup_weeks',
      title: 'ثانياً: جدول المتابعة الأسبوعي لقياس التحسن',
      type: 'table',
      columns: [
        { key: 'week', label: 'الأسبوع', type: 'text', width: '16%' },
        { key: 'occurrences', label: 'مرات التكرار', type: 'text', width: '16%' },
        { key: 'reinforcement', label: 'المعزز / الإجراء المنفذ', type: 'text', width: '34%' },
        { key: 'progress', label: 'تقييم التحسن', type: 'select', options: ['تحسن كبير', 'تحسن جزئي', 'ثابت', 'يحتاج تعديل'], width: '18%' },
        { key: 'notes', label: 'ملاحظات', type: 'text', width: '16%' },
      ],
      initialRows: 4,
    },
    {
      id: 'outcome',
      title: 'ثالثاً: التقييم الختامي والتوصيات',
      type: 'textarea',
      placeholder: 'ملخص مدى تحقق أهداف خطة تعديل السلوك وتوصيات الاستمرار أو الإغلاق...',
    },
  ],
  signatures: [
    { role: 'الموجّه الطلابي', key: 'counselor_sig' },
    { role: 'وكيل شؤون الطلاب', key: 'vp_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const CN_03_PARENT_MEETING_SUMMONS = {
  key: 'cn_03_parent_meeting_summons',
  code: 'CN-03',
  title: 'إشعار واستدعاء ولي أمر لمقابلة الموجّه الطلابي',
  subtitle: 'دعوة رسمية لطيفة ومنظمة لولي الأمر لحضور جلسة تشاورية تربوية لمصلحة الطالب',
  icon: 'mark_chat_unread',
  isConfidential: false,
  subjectField: 'student_name',
  sections: [
    {
      id: 'summons_meta',
      title: 'أولاً: بيانات الطالب وموعد اللقاء',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب', type: 'student' },
        { name: 'grade_class', label: 'الصف / الفصل', type: 'text' },
        { name: 'guardian_name', label: 'المكرم ولي الأمر', type: 'text' },
        { name: 'meeting_date', label: 'تاريخ الموعد', type: 'date' },
        { name: 'meeting_time', label: 'الوقت', type: 'text', placeholder: 'مثال: 09:30 صباحاً' },
        { name: 'meeting_purpose', label: 'موضوع اللقاء التربوي', type: 'select', options: ['متابعة التحصيل الدراسي', 'تعزيز الانضباط والسلوك', 'مناقشة حالة صحية / نفسية', 'دعم وتكريم موهبة الطالب', 'التشاور التربوي العام'] },
      ],
    },
    {
      id: 'invitation_text',
      title: 'ثانياً: نص الدعوة والتفاصيل',
      type: 'textarea',
      placeholder: 'المكرم ولي أمر الطالب حفظه الله، السلام عليكم ورحمة الله وبركاته، انطلاقاً من الشراكة التربوية بين البيت والمدرسة، نأمل حضوركم لمكتب التوجيه الطلابي في الموعد المحدد أعلاه للتشاور حول ما يخدم مصلحة ابنكم...',
    },
  ],
  signatures: [
    { role: 'الموجّه الطلابي', key: 'counselor_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const CN_04_GUIDANCE_PROGRAMS_PLAN = {
  key: 'cn_04_guidance_programs_plan',
  code: 'CN-04',
  title: 'خطة برامج التوجيه الطلابي والأسابيع التوعوية',
  subtitle: 'جدولة البرامج الإرشادية الوقائية والإنمائية والعلاجية والأسابيع التوعوية خلال الفصل الدراسي',
  icon: 'event_note',
  isConfidential: false,
  subjectField: 'term_label',
  sections: [
    {
      id: 'plan_meta',
      title: 'أولاً: بيانات الخطة الفصلية',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'term_label', label: 'الفصل الدراسي', type: 'select', options: ['الفصل الدراسي الأول', 'الفصل الدراسي الثاني', 'الفصل الدراسي الثالث'] },
        { name: 'counselor_name', label: 'الموجّه الطلابي', type: 'staff' },
        { name: 'target_group', label: 'الفئة المستهدفة', type: 'text', placeholder: 'جميع طلاب المدرسة / صفوف محددة' },
        { name: 'programs_count', label: 'إجمالي البرامج المخططة', type: 'number' },
      ],
    },
    {
      id: 'programs_matrix',
      title: 'ثانياً: مصفوفة برامج التوجيه الطلابي',
      type: 'table',
      columns: [
        { key: 'program_name', label: 'اسم البرنامج / الأسبوع التوعوي', type: 'text', width: '28%' },
        { key: 'domain', label: 'المجال', type: 'select', options: ['وقائي', 'إنمائي', 'علاجي', 'مهني', 'أسري'], width: '14%' },
        { key: 'target', label: 'المستهدفون', type: 'text', width: '18%' },
        { key: 'exec_date', label: 'موعد التنفيذ', type: 'text', width: '16%' },
        { key: 'indicator', label: 'مؤشر التحقق / الشاهد', type: 'text', width: '24%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'الموجّه الطلابي', key: 'counselor_sig', nameField: 'counselor_name' },
    { role: 'مدير المدرسة (الاعتماد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const CN_05_GUIDANCE_TERM_REPORT = {
  key: 'cn_05_guidance_term_report',
  code: 'CN-05',
  title: 'التقرير الفصلي والختامي لإنجازات التوجيه الطلابي',
  subtitle: 'ملخص إحصائي ونوعي لبرامج التوجيه، الحالات المعالجة، المتأخرين دراسياً، الموهوبين، والتوصيات',
  icon: 'assessment',
  isConfidential: false,
  subjectField: 'term_label',
  sections: [
    {
      id: 'report_stats',
      title: 'أولاً: الإحصائيات العامة للتوجيه الطلابي',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'term_label', label: 'الفترة / الفصل', type: 'select', options: ['نهاية الفصل الدراسي الأول', 'نهاية الفصل الدراسي الثاني', 'التقرير الختامي للعام الدراسي'] },
        { name: 'counselor_name', label: 'الموجّه الطلابي', type: 'staff' },
        { name: 'cases_handled', label: 'عدد الحالات الفردية المعالجة', type: 'number' },
        { name: 'sessions_total', label: 'إجمالي الجلسات الإرشادية', type: 'number' },
        { name: 'programs_executed', label: 'عدد البرامج والأسابيع المنفذة', type: 'number' },
        { name: 'parent_meetings', label: 'عدد لقاءات أولياء الأمور', type: 'number' },
      ],
    },
    {
      id: 'achievements',
      title: 'ثانياً: أبرز المنجزات والمؤشرات الإيجابية',
      type: 'textarea',
      placeholder: 'بيان بأبرز البرامج النوعية وأثرها على التحصيل الدراسي والانضباط السلوكي...',
    },
    {
      id: 'recommendations',
      title: 'ثالثاً: التحديات والتوصيات التطويرية للفترة القادمة',
      type: 'textarea',
      placeholder: 'المقترحات والاحتياجات لتطوير خدمات التوجيه الطلابي في المدرسة...',
    },
  ],
  signatures: [
    { role: 'الموجّه الطلابي', key: 'counselor_sig', nameField: 'counselor_name' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

// ==================== توزيع النماذج الـ 15 على الصفحات الأربع للموجّه ====================

// 1. الرعاية والحماية والحالات السرية (5 نماذج)
export const COUNSELOR_CARE_SCHEMAS = [
  byKey('form_05_case_study_intervention'),
  byKey('form_12_emergency_health_referral'),
  byKey('form_32_guidance_protection'),
  byKey('form_59b_low_income_humanitarian'),
  byKey('form_60_critical_family_cases'),
].filter(Boolean);

// 2. الجلسات الإرشادية وتعديل السلوك (5 نماذج)
export const COUNSELOR_GUIDANCE_SCHEMAS = [
  CN_01_COUNSELING_SESSIONS_LOG,
  CN_02_BEHAVIOR_MODIFICATION_PLAN,
  CN_03_PARENT_MEETING_SUMMONS,
  byKey('form_04_behavior_attendance'),
  byKey('form_40_guidance_meeting_minutes'),
].filter(Boolean);

// 3. صعوبات التعلم والموهوبين (3 نماذج)
export const COUNSELOR_ACADEMIC_GIFTED_SCHEMAS = [
  byKey('form_08_gifted_enrichment'),
  byKey('form_09_iep_learning_difficulties'),
  byKey('form_10_iep_disabilities'),
].filter(Boolean);

// 4. برامج التوجيه والتقارير الختامية (2 نموذجان)
export const COUNSELOR_PROGRAMS_REPORTS_SCHEMAS = [
  CN_04_GUIDANCE_PROGRAMS_PLAN,
  CN_05_GUIDANCE_TERM_REPORT,
].filter(Boolean);

export const ALL_COUNSELOR_SCHEMAS = [
  ...COUNSELOR_CARE_SCHEMAS,
  ...COUNSELOR_GUIDANCE_SCHEMAS,
  ...COUNSELOR_ACADEMIC_GIFTED_SCHEMAS,
  ...COUNSELOR_PROGRAMS_REPORTS_SCHEMAS,
];
