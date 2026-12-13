// النماذج والسجلات الإدارية للمساعد الإداري (23 نموذجاً = 12 نموذجاً معتمداً + 11 نموذجاً إدارياً جديداً)

import {
  STAFF_AFFAIRS_SCHEMAS,
} from '../../PrincipalDashboard/HumanResources/humanResourcesSchemas';
import {
  BUDGET_CUSTODY_SCHEMAS,
  BUILDING_MAINTENANCE_SCHEMAS,
  SAFETY_EMERGENCY_SCHEMAS,
} from '../../PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';
import {
  BEHAVIOR_ATTENDANCE_SCHEMAS,
  GUIDANCE_CARE_SCHEMAS,
} from '../../PrincipalDashboard/StudentAffairs/behaviorGuidanceSchemas';
import {
  MEETINGS_QUALITY_SCHEMAS,
} from '../../PrincipalDashboard/PlanningGovernance/MeetingsQuality/meetingsQualitySchemas';

const EXISTING_POOL = [
  ...STAFF_AFFAIRS_SCHEMAS,
  ...BUDGET_CUSTODY_SCHEMAS,
  ...BUILDING_MAINTENANCE_SCHEMAS,
  ...SAFETY_EMERGENCY_SCHEMAS,
  ...BEHAVIOR_ATTENDANCE_SCHEMAS,
  ...GUIDANCE_CARE_SCHEMAS,
  ...MEETINGS_QUALITY_SCHEMAS,
];

const byKey = (key) => EXISTING_POOL.find((s) => s.key === key);

// ==================== 11 نموذجاً إدارياً جديداً للمساعد الإداري ====================

export const AS_01_STAFF_PERMISSION = {
  key: 'as_01_staff_permission',
  code: 'AS-01',
  title: 'استمارة استئذان موظف / معلم أثناء الدوام الرسمي',
  subtitle: 'توثيق خروج منسوب أثناء ساعات العمل الرسمية وتحديد وقت الخروج والعودة والبديل',
  icon: 'schedule_send',
  isConfidential: false,
  subjectField: 'employee_name',
  sections: [
    {
      id: 'perm_info',
      title: 'أولاً: بيانات المنسوب والاستئذان',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'employee_name', label: 'اسم المنسوب', type: 'staff' },
        { name: 'job_title', label: 'الوظيفة / التخصص', type: 'text' },
        { name: 'exit_time', label: 'وقت الخروج', type: 'text', placeholder: 'مثال: 10:15 صباحاً' },
        { name: 'return_time', label: 'وقت العودة المتوقع', type: 'text', placeholder: 'مثال: 11:30 صباحاً' },
        { name: 'reason', label: 'سبب الاستئذان', type: 'select', options: ['مراجعة طبية', 'ظرف أسري طارئ', 'مراجعة جهة حكومية', 'مهمة عمل رسمية', 'أخرى'] },
        { name: 'substitute_name', label: 'المكلف بالتغطية (إن وجد)', type: 'staff' },
      ],
    },
    {
      id: 'notes',
      title: 'ثانياً: تفاصيل إضافية',
      type: 'textarea',
      placeholder: 'أي ملاحظات إضافية أو مستندات مرفقة...',
    },
  ],
  signatures: [
    { role: 'طالب الاستئذان', key: 'emp_sig', nameField: 'employee_name' },
    { role: 'المساعد الإداري (رصد الدوام)', key: 'admin_sig' },
    { role: 'مدير المدرسة (الموافقة)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_02_LEAVE_REQUEST = {
  key: 'as_02_leave_request',
  code: 'AS-02',
  title: 'نموذج طلب إجازة اضطرارية / مرضية لمنسوب',
  subtitle: 'تقديم وتوثيق طلبات الإجازات الاضطرارية أو المرضية أو الرسمية قبل رفعها في نظام فارس',
  icon: 'event_busy',
  isConfidential: false,
  subjectField: 'employee_name',
  sections: [
    {
      id: 'leave_info',
      title: 'أولاً: بيانات الإجازة',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'employee_name', label: 'اسم المنسوب', type: 'staff' },
        { name: 'leave_type', label: 'نوع الإجازة', type: 'select', options: ['اضطرارية', 'مرضية (صحتي)', 'مرافقة مريض', 'وفاة / عزاء', 'أبوة / أمومة', 'أخرى'] },
        { name: 'start_date', label: 'تاريخ بداية الإجازة', type: 'date' },
        { name: 'end_date', label: 'تاريخ نهاية الإجازة', type: 'date' },
        { name: 'days_count', label: 'عدد الأيام', type: 'number' },
        { name: 'faris_status', label: 'حالة الرفع في نظام فارس', type: 'select', options: ['بانتظار الرفع', 'تم الرفع في فارس', 'معتمدة في فارس'] },
      ],
    },
    {
      id: 'notes',
      title: 'ثانياً: المبررات والمرفقات',
      type: 'textarea',
      placeholder: 'رقم التقرير الطبي (صحتي) أو مبررات الإجازة...',
    },
  ],
  signatures: [
    { role: 'مقدم الطلب', key: 'emp_sig', nameField: 'employee_name' },
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_03_MONTHLY_ABSENCE_REPORT = {
  key: 'as_03_monthly_absence_report',
  code: 'AS-03',
  title: 'استمارة حصر الغياب والتأخر الشهري للمنسوبين',
  subtitle: 'تجميع شهري لساعات التأخر وأيام الغياب بعذر وبدون عذر لرفعها لشؤون الموظفين ونظام فارس',
  icon: 'calendar_today',
  isConfidential: false,
  subjectField: 'month_label',
  sections: [
    {
      id: 'month_meta',
      title: 'أولاً: بيانات الشهر',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'month_label', label: 'الشهر', type: 'text', placeholder: 'مثال: شهر جمادى الثانية 1447هـ' },
        { name: 'total_staff', label: 'إجمالي منسوبي المدرسة', type: 'number' },
      ],
    },
    {
      id: 'absence_table',
      title: 'ثانياً: بيان الغياب والتأخر الشهري',
      type: 'table',
      columns: [
        { key: 'employee_name', label: 'اسم المنسوب', type: 'staff', width: '28%' },
        { key: 'excused_days', label: 'غياب بعذر (يوم)', type: 'text', width: '15%' },
        { key: 'unexcused_days', label: 'غياب بدون عذر', type: 'text', width: '15%' },
        { key: 'late_minutes', label: 'إجمالي التأخر (دقيقة)', type: 'text', width: '18%' },
        { key: 'notes', label: 'الإجراء / فارس', type: 'text', width: '24%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري (معد الحصر)', key: 'admin_sig' },
    { role: 'مدير المدرسة (الاعتماد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_04_EXTRA_TASKS_ASSIGNMENT = {
  key: 'as_04_extra_tasks_assignment',
  code: 'AS-04',
  title: 'استمارة تكليف بمهام إضافية داخل المدرسة',
  subtitle: 'تكليف رسمي لمنسوب بمهمة إدارية أو إشرافية أو تنظيمية مؤقتة أو فصلية وتوثيق القبول',
  icon: 'assignment_ind',
  isConfidential: false,
  subjectField: 'employee_name',
  sections: [
    {
      id: 'task_info',
      title: 'أولاً: بيانات التكليف',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'employee_name', label: 'اسم المنسوب المكلّف', type: 'staff' },
        { name: 'task_title', label: 'المهمة المكلّف بها', type: 'text' },
        { name: 'start_date', label: 'تاريخ بدء التكليف', type: 'date' },
        { name: 'duration', label: 'مدة التكليف', type: 'text', placeholder: 'مثال: الفصل الدراسي الأول' },
      ],
    },
    {
      id: 'task_scope',
      title: 'ثانياً: نطاق المهام والمسؤوليات',
      type: 'textarea',
      placeholder: 'تحديد المهام المطلوبة ومؤشرات التنفيذ والتقارير الدورية...',
    },
  ],
  signatures: [
    { role: 'المنسوب المكلّف (توقيع بالعلم)', key: 'emp_sig', nameField: 'employee_name' },
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_05_STUDENT_ADMISSION = {
  key: 'as_05_student_admission',
  code: 'AS-05',
  title: 'استمارة تسجيل وقبول طالب جديد / منقول',
  subtitle: 'استكمال مسوّغات القبول والتسجيل والتحقق من الوثائق وإدراج الطالب في نظام نور',
  icon: 'person_add',
  isConfidential: false,
  subjectField: 'student_name',
  sections: [
    {
      id: 'student_info',
      title: 'أولاً: بيانات الطالب وولي الأمر',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب الرباعي', type: 'student' },
        { name: 'national_id', label: 'رقم الهوية / الإقامة', type: 'text' },
        { name: 'admission_type', label: 'نوع القبول', type: 'select', options: ['مستجد', 'منقول من مدرسة داخلية', 'قادم من خارج المملكة', 'إعادة قيد'] },
        { name: 'target_grade', label: 'الصف المقبول به', type: 'text' },
        { name: 'previous_school', label: 'المدرسة السابقة (إن وجدت)', type: 'text' },
        { name: 'guardian_phone', label: 'جوال ولي الأمر', type: 'text' },
      ],
    },
    {
      id: 'docs_check',
      title: 'ثانياً: مسوّغات القبول والوثائق المستلمة',
      type: 'checklist',
      columns: [
        { key: 'received', label: 'مستلم', type: 'radio' },
        { key: 'pending', label: 'ناقص', type: 'radio' },
        { key: 'notes', label: 'ملاحظات', type: 'text' },
      ],
      items: [
        'صورة سجل الأسرة / الإقامة سارية المفعول',
        'شهادة الميلاد وسجل التطعيمات والفحص الطبي',
        'الشهادات الدراسية السابقة وملف الطالب (للمنقولين)',
        'قبول الطلب وتثبيت القيد في نظام نور',
      ],
    },
  ],
  signatures: [
    { role: 'المساعد الإداري (القبول والتسجيل)', key: 'admin_sig' },
    { role: 'ولي الأمر', key: 'parent_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_06_DROPOUT_STUDENTS_LOG = {
  key: 'as_06_dropout_students_log',
  code: 'AS-06',
  title: 'استمارة حصر ومتابعة الطلاب المنقطعين',
  subtitle: 'رصد الطلاب المنقطعين عن الدراسة وتوثيق إجراءات التواصل والإشعارات الرسمية قبل الرفع',
  icon: 'person_search',
  isConfidential: false,
  subjectField: 'period_label',
  sections: [
    {
      id: 'meta',
      title: 'أولاً: بيانات فترة الحصر',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'period_label', label: 'الشهر / الفصل', type: 'text' },
        { name: 'total_dropouts', label: 'عدد المنقطعين', type: 'number' },
      ],
    },
    {
      id: 'dropouts_table',
      title: 'ثانياً: بيان الطلاب المنقطعين وإجراءات التواصل',
      type: 'table',
      columns: [
        { key: 'student_name', label: 'اسم الطالب', type: 'student', width: '25%' },
        { key: 'grade_class', label: 'الصف / الفصل', type: 'text', width: '15%' },
        { key: 'last_attendance', label: 'آخر يوم حضور', type: 'text', width: '16%' },
        { key: 'contact_action', label: 'إجراء التواصل', type: 'select', options: ['اتصال هاتفي', 'إشعار رسمي', 'تحويل للموجه', 'رفع لإدارة التعليم'], width: '20%' },
        { key: 'notes', label: 'النتيجة / السبب', type: 'text', width: '24%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_07_STUDENT_FILE_HANDOVER = {
  key: 'as_07_student_file_handover',
  code: 'AS-07',
  title: 'نموذج تسليم واستلام ملف طالب رسمي',
  subtitle: 'إقرار تسليم ملف الطالب الورقي والشهادات الأصلية لولي الأمر عند النقل أو التخرج',
  icon: 'folder_shared',
  isConfidential: false,
  subjectField: 'student_name',
  sections: [
    {
      id: 'file_info',
      title: 'أولاً: بيانات الطالب والمستلم',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب', type: 'student' },
        { name: 'grade_class', label: 'الصف الدراسي', type: 'text' },
        { name: 'reason', label: 'سبب التسليم', type: 'select', options: ['نقل لمدرسة أخرى', 'تخرج / انتقال مرحلة', 'سحب ملف', 'أخرى'] },
        { name: 'target_school', label: 'المدرسة المنقول إليها', type: 'text' },
        { name: 'receiver_name', label: 'اسم المستلم (ولي الأمر / المفوض)', type: 'text' },
        { name: 'receiver_id', label: 'رقم هوية المستلم', type: 'text' },
      ],
    },
    {
      id: 'contents',
      title: 'ثانياً: محتويات الملف المسلّم',
      type: 'textarea',
      placeholder: 'الشهادات الأصلية، بطاقة التطعيم، صور الهوية، السجل الصحي، وإخلاء الطرف في نظام نور...',
    },
  ],
  signatures: [
    { role: 'المسلّم (المساعد الإداري)', key: 'admin_sig' },
    { role: 'المستلم (توقيع بالاستلام)', key: 'recv_sig', nameField: 'receiver_name' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_08_ELECTRONIC_CORRESPONDENCE = {
  key: 'as_08_electronic_correspondence',
  code: 'AS-08',
  title: 'سجل حصر المراسلات الإلكترونية والمنصات الوزارية',
  subtitle: 'توثيق المعاملات والطلبات المرسلة والواردة عبر البريد الوزاري ونظام الاتصالات الإدارية وفارس ونور',
  icon: 'mark_email_unread',
  isConfidential: false,
  subjectField: 'period_label',
  sections: [
    {
      id: 'meta',
      title: 'أولاً: بيانات السجل',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'period_label', label: 'الفترة / الشهر', type: 'text' },
        { name: 'responsible', label: 'المسؤول عن القيد', type: 'staff' },
      ],
    },
    {
      id: 'correspondence_log',
      title: 'ثانياً: جدول المراسلات الإلكترونية',
      type: 'table',
      columns: [
        { key: 'ref_no', label: 'رقم القيد', type: 'text', width: '14%' },
        { key: 'platform', label: 'المنصة / القناة', type: 'select', options: ['البريد الوزاري', 'نظام الاتصالات الإدارية', 'فارس', 'نور', 'مدرستي'], width: '18%' },
        { key: 'direction', label: 'النوع', type: 'select', options: ['صادر', 'وارد'], width: '10%' },
        { key: 'subject', label: 'موضوع المراسلة', type: 'text', width: '34%' },
        { key: 'action_taken', label: 'الإجراء المتخذ', type: 'text', width: '24%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_09_CIRCULARS_DISTRIBUTION_LOG = {
  key: 'as_09_circulars_distribution_log',
  code: 'AS-09',
  title: 'سجل قيد وتوزيع التعاميم الوزارية والداخلية',
  subtitle: 'توثيق استلام التعاميم الواردة من وزارة التعليم وإدارة التعليم وتعميمها على المنسوبين في الوقت المحدد',
  icon: 'campaign',
  isConfidential: false,
  subjectField: 'period_label',
  sections: [
    {
      id: 'meta',
      title: 'أولاً: بيانات السجل',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'period_label', label: 'الفصل الدراسي / الشهر', type: 'text' },
        { name: 'total_circulars', label: 'إجمالي التعاميم المقيدة', type: 'number' },
      ],
    },
    {
      id: 'circulars_table',
      title: 'ثانياً: بيان التعاميم وتوزيعها',
      type: 'table',
      columns: [
        { key: 'circular_no', label: 'رقم التعميم وتاريخه', type: 'text', width: '18%' },
        { key: 'issuer', label: 'الجهة المصدرة', type: 'text', width: '18%' },
        { key: 'title', label: 'موضوع التعميم', type: 'text', width: '32%' },
        { key: 'target', label: 'الفئة المستهدفة', type: 'text', width: '16%' },
        { key: 'status', label: 'حالة التبليغ', type: 'select', options: ['تم التبليغ بالكامل', 'جاري التبليغ', 'للحفظ والأرشفة'], width: '16%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_10_CIRCULAR_ACKNOWLEDGEMENT = {
  key: 'as_10_circular_acknowledgement',
  code: 'AS-10',
  title: 'نموذج توقيع المنسوبين بالعلم والاطلاع على التعميم',
  subtitle: 'كشف إثبات اطلاع وتوقيع منسوبي المدرسة بالعلم على تعميم وزاري أو داخلي محدد',
  icon: 'fact_check',
  isConfidential: false,
  subjectField: 'circular_title',
  sections: [
    {
      id: 'circular_info',
      title: 'أولاً: بيانات التعميم',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'circular_no', label: 'رقم التعميم', type: 'text' },
        { name: 'circular_date', label: 'تاريخ التعميم', type: 'date' },
        { name: 'circular_title', label: 'موضوع التعميم', type: 'text' },
        { name: 'issuer', label: 'الجهة المصدرة', type: 'text' },
      ],
    },
    {
      id: 'staff_signatures',
      title: 'ثانياً: كشف توقيعات المنسوبين بالعلم والاطلاع',
      type: 'table',
      columns: [
        { key: 'employee_name', label: 'اسم المنسوب', type: 'staff', width: '35%' },
        { key: 'job_title', label: 'الوظيفة', type: 'text', width: '20%' },
        { key: 'ack_date', label: 'تاريخ الاطلاع', type: 'text', width: '20%' },
        { key: 'signature', label: 'التوقيع بالعلم', type: 'signature', width: '25%' },
      ],
      initialRows: 5,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const AS_11_INTERNAL_DECISIONS_ARCHIVE = {
  key: 'as_11_internal_decisions_archive',
  code: 'AS-11',
  title: 'أرشيف القرارات الإدارية الداخلية وتوزيع اللجان',
  subtitle: 'فهرس رسمي لجميع القرارات الداخلية الصادرة من إدارة المدرسة وتشكيلات اللجان المدرسية خلال العام',
  icon: 'inventory_2',
  isConfidential: false,
  subjectField: 'term_label',
  sections: [
    {
      id: 'meta',
      title: 'أولاً: بيانات الأرشيف',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'term_label', label: 'العام / الفصل الدراسي', type: 'text' },
        { name: 'total_decisions', label: 'إجمالي القرارات المؤرشفة', type: 'number' },
      ],
    },
    {
      id: 'decisions_table',
      title: 'ثانياً: فهرس القرارات الإدارية الداخلية',
      type: 'table',
      columns: [
        { key: 'decision_no', label: 'رقم القرار', type: 'text', width: '14%' },
        { key: 'decision_date', label: 'التاريخ', type: 'text', width: '14%' },
        { key: 'subject', label: 'موضوع القرار / اللجنة', type: 'text', width: '38%' },
        { key: 'assigned_to', label: 'المشمولون بالقرار', type: 'text', width: '20%' },
        { key: 'archive_ref', label: 'رقم الملف / الحفظ', type: 'text', width: '14%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'المساعد الإداري (الأرشفة)', key: 'admin_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

// ==================== توزيع النماذج الـ 23 على الأقسام الأربعة للمساعد الإداري ====================

// 1. شؤون الموظفين والدوام (8 نماذج)
export const ADMIN_STAFF_ATTENDANCE_SCHEMAS = [
  AS_01_STAFF_PERMISSION,
  AS_02_LEAVE_REQUEST,
  AS_03_MONTHLY_ABSENCE_REPORT,
  AS_04_EXTRA_TASKS_ASSIGNMENT,
  byKey('form_21_daily_duty_books'),
  byKey('form_37_confidential_accountability'),
  byKey('form_54_commencement_clearance'),
  byKey('form_41_official_letter_draft'),
].filter(Boolean);

// 2. شؤون الطلاب والقبول (6 نماذج)
export const ADMIN_STUDENT_ADMISSION_SCHEMAS = [
  AS_05_STUDENT_ADMISSION,
  AS_06_DROPOUT_STUDENTS_LOG,
  AS_07_STUDENT_FILE_HANDOVER,
  byKey('form_44_early_dismissal_log'),
  byKey('form_45_daily_absence_tardiness'),
  byKey('form_30_noor_madrasati_data'),
].filter(Boolean);

// 3. السجلات الإدارية اليومية (6 نماذج)
export const ADMIN_DAILY_REGISTERS_SCHEMAS = [
  byKey('form_15_correspondence_log'),
  byKey('form_46_visitors_log'),
  byKey('form_22_custody_handover'),
  byKey('form_48_preventive_maintenance'),
  byKey('form_16_council_meeting_minutes'),
  AS_08_ELECTRONIC_CORRESPONDENCE,
].filter(Boolean);

// 4. التعاميم والقرارات (3 نماذج)
export const ADMIN_CIRCULARS_DECISIONS_SCHEMAS = [
  AS_09_CIRCULARS_DISTRIBUTION_LOG,
  AS_10_CIRCULAR_ACKNOWLEDGEMENT,
  AS_11_INTERNAL_DECISIONS_ARCHIVE,
].filter(Boolean);

export const ALL_ADMIN_STAFF_SCHEMAS = [
  ...ADMIN_STAFF_ATTENDANCE_SCHEMAS,
  ...ADMIN_STUDENT_ADMISSION_SCHEMAS,
  ...ADMIN_DAILY_REGISTERS_SCHEMAS,
  ...ADMIN_CIRCULARS_DECISIONS_SCHEMAS,
];
