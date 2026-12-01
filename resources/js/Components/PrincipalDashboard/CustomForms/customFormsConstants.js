export const CUSTOM_FORM_DEPARTMENTS = [
  {
    value: 'planning_governance',
    label: 'التخطيط والحوكمة',
    sections: [
      { value: 'meetings-quality', label: 'المحاضر والتقويم الذاتي' },
      { value: 'custom', label: 'قسم المسودات المخصصة فقط' },
    ],
  },
  {
    value: 'teaching_learning',
    label: 'التعليم والتعلم',
    sections: [
      { value: 'timetable-waiting', label: 'الجدول وحصص الانتظار' },
      { value: 'curriculum-resources', label: 'الخطط والمناهج والمصادر' },
      { value: 'achievement-exams', label: 'الاختبارات والتحصيل والعلاجية' },
    ],
  },
  {
    value: 'human_resources',
    label: 'الموارد البشرية والتطوير',
    sections: [
      { value: 'performance-visits', label: 'الأداء والزيارات الصفية' },
      { value: 'training-plc', label: 'التدريب ومجتمعات التعلم' },
      { value: 'staff-affairs', label: 'التشكيلات وشؤون الموظفين' },
    ],
  },
  {
    value: 'finance_facilities',
    label: 'الشؤون المالية والمرافق',
    sections: [
      { value: 'budget-custody', label: 'الميزانية والعهد' },
      { value: 'building-maintenance', label: 'الصيانة وجاهزية المبنى' },
      { value: 'safety-emergency', label: 'الأمن والسلامة والطوارئ' },
      { value: 'canteen', label: 'المقصف المدرسي' },
    ],
  },
  {
    value: 'student_affairs',
    label: 'شؤون الطلاب والأنشطة',
    sections: [
      { value: 'behavior-attendance', label: 'السلوك والمواظبة والانضباط' },
      { value: 'guidance-care', label: 'التوجيه والرعاية الصحية' },
      { value: 'activities', label: 'الأنشطة غير الصفية' },
      { value: 'community-partnership', label: 'شراكة الأسرة والمجتمع' },
    ],
  },
];

export const CUSTOM_FIELD_TYPES = [
  { value: 'text', label: 'نص قصير' },
  { value: 'number', label: 'رقم' },
  { value: 'staff', label: 'اختيار منسوب / معلم' },
  { value: 'student', label: 'اختيار طالب' },
  { value: 'select', label: 'قائمة اختيار' },
  { value: 'textarea', label: 'فقرة نصية' },
];

export function createEmptyCustomDraft() {
  return {
    id: null,
    title: '',
    subtitle: '',
    department: 'planning_governance',
    section: 'meetings-quality',
    is_confidential: false,
    show_seal: true,
    is_active: true,
    sections: [
      {
        id: 'sec_info',
        type: 'fields',
        title: 'البيانات الأساسية',
        columns: 2,
        fields: [
          { name: 'subject', label: 'الموضوع / البيان', type: 'text' },
          { name: 'target_person', label: 'المعني / المسؤول', type: 'staff' },
        ],
      },
      {
        id: 'sec_members',
        type: 'table',
        title: 'الأعضاء والمشاركون',
        enableMemberSignatures: true,
        defaultRows: 3,
        columns: [
          { key: 'name', label: 'الاسم', type: 'staff' },
          { key: 'role', label: 'الصفة / الدور', type: 'text' },
          { key: 'notes', label: 'ملاحظات', type: 'text' },
        ],
      },
      {
        id: 'sec_notes',
        type: 'textarea',
        title: 'التفاصيل والتوصيات',
        rows: 3,
      },
    ],
    signatures: [
      { key: 'preparer', role: 'معد النموذج', defaultToPrincipal: false },
      { key: 'principal', role: 'مدير المدرسة', defaultToPrincipal: true },
    ],
  };
}
