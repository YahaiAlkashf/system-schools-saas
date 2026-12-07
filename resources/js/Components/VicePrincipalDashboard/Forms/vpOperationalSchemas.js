// النماذج والسجلات التشغيلية لوكيل المدرسة (35 نموذجاً = 24 نموذجاً معتمداً + 11 نموذجاً تشغيلياً جديداً للوكيل)

import {
  TIMETABLE_WAITING_SCHEMAS,
  ACHIEVEMENT_EXAMS_SCHEMAS,
} from '../../PrincipalDashboard/TeachingLearning/teachingLearningSchemas';
import {
  PERFORMANCE_VISITS_SCHEMAS,
  TRAINING_PLC_SCHEMAS,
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
  ACTIVITIES_SCHEMAS,
  COMMUNITY_PARTNERSHIP_SCHEMAS,
} from '../../PrincipalDashboard/StudentAffairs/activitiesPartnershipSchemas';
import {
  MEETINGS_QUALITY_SCHEMAS,
} from '../../PrincipalDashboard/PlanningGovernance/MeetingsQuality/meetingsQualitySchemas';

const EXISTING_SCHEMA_POOL = [
  ...TIMETABLE_WAITING_SCHEMAS,
  ...ACHIEVEMENT_EXAMS_SCHEMAS,
  ...PERFORMANCE_VISITS_SCHEMAS,
  ...TRAINING_PLC_SCHEMAS,
  ...STAFF_AFFAIRS_SCHEMAS,
  ...BUDGET_CUSTODY_SCHEMAS,
  ...BUILDING_MAINTENANCE_SCHEMAS,
  ...SAFETY_EMERGENCY_SCHEMAS,
  ...BEHAVIOR_ATTENDANCE_SCHEMAS,
  ...GUIDANCE_CARE_SCHEMAS,
  ...ACTIVITIES_SCHEMAS,
  ...COMMUNITY_PARTNERSHIP_SCHEMAS,
  ...MEETINGS_QUALITY_SCHEMAS,
];

const byKey = (key) => EXISTING_SCHEMA_POOL.find((schema) => schema.key === key);

// ==================== 11 نموذجاً تشغيلياً جديداً للوكيل ====================

export const VP_08_OPEN_EXAM_ENVELOPES = {
  key: 'vp_08_open_exam_envelopes',
  code: 'VP-08',
  title: 'محضر فتح مظاريف أسئلة الاختبارات',
  subtitle: 'توثيق سلامة الأختام وفتح مظاريف الأسئلة قبل بدء جلسة الاختبار بحضور لجنة الكنترول',
  icon: 'mark_email_read',
  isConfidential: false,
  subjectField: 'subject_name',
  sections: [
    {
      id: 'exam_session',
      title: 'أولاً: بيانات جلسة الاختبار والمظروف',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'exam_period', label: 'فترة الاختبار', type: 'select', options: ['نهاية الفصل الدراسي الأول', 'نهاية الفصل الدراسي الثاني', 'نهاية الفصل الدراسي الثالث', 'الدور الثاني / البديل'] },
        { name: 'day_name', label: 'اليوم', type: 'select', options: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'] },
        { name: 'subject_name', label: 'المادة الدراسية', type: 'text', placeholder: 'مثال: الرياضيات' },
        { name: 'grade_level', label: 'الصف / المرحلة', type: 'text', placeholder: 'مثال: الصف الثالث المتوسط' },
        { name: 'session_number', label: 'رقم الفترة', type: 'select', options: ['الفترة الأولى', 'الفترة الثانية'] },
        { name: 'opening_time', label: 'وقت فتح المظروف', type: 'text', placeholder: 'مثال: 07:15 صباحاً' },
        { name: 'envelopes_count', label: 'عدد المظاريف المفتوحة', type: 'number' },
        { name: 'sheets_count', label: 'إجمالي عدد أوراق الأسئلة', type: 'number' },
      ],
    },
    {
      id: 'integrity_checks',
      title: 'ثانياً: التحقق من سلامة المظاريف',
      type: 'checklist',
      columns: [
        { key: 'verified', label: 'سليم / متحقق', type: 'radio' },
        { key: 'issue', label: 'يوجد ملاحظة', type: 'radio' },
        { key: 'notes', label: 'ملاحظات', type: 'text' },
      ],
      items: [
        'سلامة أختام المظروف وعدم وجود أي أثر للفتح أو التلف المسبق',
        'مطابقة عنوان المادة والصف والفترة المكتوبة على المظروف لجدول اليوم',
        'اكتمال عدد أوراق الأسئلة ومطابقتها لعدد الطلاب المختبرين مع الاحتياط',
        'وضوح الطباعة وعدم وجود صفحات ناقصة أو غير مقروءة',
      ],
    },
    {
      id: 'committee_notes',
      title: 'ثالثاً: ملاحظات اللجنة وإقرار الفتح',
      type: 'textarea',
      placeholder: 'أُثبت سلامة المظاريف وتوزيعها على اللجان في الوقت المحدد دون ملاحظات...',
    },
  ],
  signatures: [
    { role: 'وكيل الشؤون التعليمية (رئيس الكنترول)', key: 'vp_sig' },
    { role: 'عضو لجنة الكنترول', key: 'member_sig' },
    { role: 'مدير المدرسة (للاعتماد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_09_EXAM_DAILY_ABSENCE = {
  key: 'vp_09_exam_daily_absence',
  code: 'VP-09',
  title: 'كشف الغياب اليومي في الاختبارات',
  subtitle: 'حصر الطلاب الغائبين يومياً في كل فترة اختبار وتوثيق التواصل الفوري مع أولياء الأمور',
  icon: 'person_off',
  isConfidential: false,
  subjectField: 'subject_name',
  sections: [
    {
      id: 'session_info',
      title: 'أولاً: بيانات يوم الاختبار',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'day_name', label: 'اليوم', type: 'select', options: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'] },
        { name: 'subject_name', label: 'المادة الدراسية', type: 'text' },
        { name: 'session_number', label: 'الفترة', type: 'select', options: ['الفترة الأولى', 'الفترة الثانية'] },
        { name: 'total_absent', label: 'إجمالي الغائبين', type: 'number' },
      ],
    },
    {
      id: 'absent_students',
      title: 'ثانياً: بيان الطلاب الغائبين وإجراء التواصل',
      type: 'table',
      columns: [
        { key: 'student_name', label: 'اسم الطالب', type: 'student', width: '26%' },
        { key: 'grade_class', label: 'الصف / اللجنة', type: 'text', width: '16%' },
        { key: 'seat_no', label: 'رقم الجلوس', type: 'text', width: '12%' },
        { key: 'contact_status', label: 'التواصل مع ولي الأمر', type: 'select', options: ['تم التواصل', 'لم يرد', 'أُرسلت رسالة', 'قدم عذراً'], width: '20%' },
        { key: 'notes', label: 'السبب / الملاحظات', type: 'text', width: '26%' },
      ],
      initialRows: 4,
    },
    {
      id: 'summary_notes',
      title: 'ثالثاً: توصيات لجنة الاختبارات',
      type: 'textarea',
      placeholder: 'إحالة الأعذار الطبية للجنة التوجيه وتحديد موعد الاختبار البديل وفق اللائحة...',
    },
  ],
  signatures: [
    { role: 'مسؤول رصد الغياب', key: 'recorder_sig' },
    { role: 'وكيل المدرسة', key: 'vp_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_10_ANSWER_SHEETS_HANDOVER = {
  key: 'vp_10_answer_sheets_handover',
  code: 'VP-10',
  title: 'كشف تسليم أوراق الإجابة للمصححين والمراجعة',
  subtitle: 'توثيق حركة تسليم واستلام مظاريف أوراق الإجابة بين الكنترول ومعلمي التصحيح والمراجعة',
  icon: 'grading',
  isConfidential: false,
  subjectField: 'subject_name',
  sections: [
    {
      id: 'handover_info',
      title: 'أولاً: بيانات المادة واللجان',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'subject_name', label: 'المادة الدراسية', type: 'text' },
        { name: 'grade_level', label: 'الصف الدراسي', type: 'text' },
        { name: 'present_count', label: 'عدد الأوراق المسلّمة (الحاضرون)', type: 'number' },
        { name: 'absent_count', label: 'عدد الغائبين', type: 'number' },
      ],
    },
    {
      id: 'handover_log',
      title: 'ثانياً: سجل التسليم والاستلام (التصحيح والمراجعة)',
      type: 'table',
      columns: [
        { key: 'teacher_name', label: 'اسم المعلم (مصحح / مراجع)', type: 'staff', width: '26%' },
        { key: 'task_role', label: 'المهمة', type: 'select', options: ['تصحيح', 'مراجعة أولى', 'مراجعة نهائية', 'رصد نور'], width: '16%' },
        { key: 'sheets_qty', label: 'عدد الأوراق', type: 'text', width: '12%' },
        { key: 'out_time', label: 'وقت التسليم', type: 'text', width: '15%' },
        { key: 'in_time', label: 'وقت الإعادة', type: 'text', width: '15%' },
        { key: 'notes', label: 'ملاحظات', type: 'text', width: '16%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'رئيس لجنة الكنترول (الوكيل)', key: 'vp_sig' },
    { role: 'منسق التصحيح والمراجعة', key: 'coord_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_11_CONTROL_ROOM_HANDOVER = {
  key: 'vp_11_control_room_handover',
  code: 'VP-11',
  title: 'بيان استلام وتسليم الكنترول وأرشيف الاختبارات',
  subtitle: 'محضر إقفال وتسليم عُهدة وملفات الكنترول وأوراق الإجابة بعد انتهاء فترة الاختبارات',
  icon: 'inventory',
  isConfidential: false,
  subjectField: 'exam_term',
  sections: [
    {
      id: 'control_info',
      title: 'أولاً: بيانات فترة الكنترول',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'exam_term', label: 'الفصل / الفترة', type: 'text', placeholder: 'مثال: اختبارات نهاية الفصل الأول' },
        { name: 'deliverer_name', label: 'المسلّم (رئيس الكنترول)', type: 'staff' },
        { name: 'receiver_name', label: 'المستلم (مسؤول الحفظ / الأرشيف)', type: 'staff' },
        { name: 'storage_location', label: 'مقر الحفظ المؤمّن', type: 'text', placeholder: 'مثال: خزانة الكنترول الرئيسية' },
      ],
    },
    {
      id: 'control_items',
      title: 'ثانياً: محتويات التسليم والأرشفة',
      type: 'checklist',
      columns: [
        { key: 'delivered', label: 'تم التسليم', type: 'radio' },
        { key: 'missing', label: 'ناقص', type: 'radio' },
        { key: 'notes', label: 'العدد / الملاحظات', type: 'text' },
      ],
      items: [
        'مظاريف أوراق إجابات الطلاب مرتبة ومختومة حسب الصف والمادة',
        'نماذج الأسئلة ونماذج الإجابة المعتمدة وتوزيع الدرجات',
        'كشوف الغياب اليومي ومحاضر فتح المظاريف واللجان',
        'كشوف رصد الدرجات ومطابقتها مع نظام نور (تبييض الدرجات)',
        'مفاتيح غرفة الكنترول والخزائن المؤمّنة',
      ],
    },
    {
      id: 'notes',
      title: 'ثالثاً: ملاحظات التسليم',
      type: 'textarea',
      placeholder: 'تم جرد واستلام كافة ملفات الكنترول ومطابقتها وحفظها في المكان المخصص...',
    },
  ],
  signatures: [
    { role: 'المسلّم (وكيل الشؤون التعليمية)', key: 'vp_sig', nameField: 'deliverer_name' },
    { role: 'المستلم', key: 'recv_sig', nameField: 'receiver_name' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_12_GRADE_MODIFICATION = {
  key: 'vp_12_grade_modification',
  code: 'VP-12',
  title: 'استمارة تعديل درجة طالب بعد الرصد',
  subtitle: 'توثيق رسمي ومبرّر لأي تعديل على درجة طالب (قبل/بعد) مع موافقة المعلم والوكيل واعتماد المدير',
  icon: 'edit_note',
  isConfidential: false,
  subjectField: 'student_name',
  sections: [
    {
      id: 'student_grade_info',
      title: 'أولاً: بيانات الطالب والمادة',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب', type: 'student' },
        { name: 'grade_class', label: 'الصف / الفصل', type: 'text' },
        { name: 'subject_name', label: 'المادة الدراسية', type: 'text' },
        { name: 'teacher_name', label: 'معلم المادة', type: 'staff' },
        { name: 'grade_before', label: 'الدرجة قبل التعديل', type: 'text', placeholder: 'مثال: 34 / 40' },
        { name: 'grade_after', label: 'الدرجة بعد التعديل', type: 'text', placeholder: 'مثال: 38 / 40' },
        { name: 'modification_reason', label: 'سبب التعديل', type: 'select', options: ['خطأ في جمع الدرجات', 'خطأ في الإدخال بنظام نور', 'إعادة تصحيح ومراجعة سؤال', 'اختبار بديل بعذر مقبول', 'أخرى'] },
        { name: 'noor_updated', label: 'حالة التحديث في نظام نور', type: 'select', options: ['بانتظار الاعتماد للتحديث', 'تم التحديث في نظام نور'] },
      ],
    },
    {
      id: 'justification',
      title: 'ثانياً: التفصيل والمبررات النظامية',
      type: 'textarea',
      placeholder: 'توضيح دقيق لموضع الخطأ ورقم السؤال أو مبرر التعديل مع إرفاق صورة ورقة الإجابة...',
    },
  ],
  signatures: [
    { role: 'معلم المادة', key: 'teacher_sig', nameField: 'teacher_name' },
    { role: 'وكيل الشؤون التعليمية', key: 'vp_sig' },
    { role: 'مدير المدرسة (الاعتماد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_13_PLACEMENT_TEST = {
  key: 'vp_13_placement_test',
  code: 'VP-13',
  title: 'استمارة تحديد المستوى للطلاب المستجدين والمنقولين',
  subtitle: 'تقييم المهارات الأساسية وتحديد الصف المناسب للطلاب المستجدين أو المنقطعين أو القادمين من الخارج',
  icon: 'quiz',
  isConfidential: false,
  subjectField: 'student_name',
  sections: [
    {
      id: 'student_info',
      title: 'أولاً: بيانات الطالب المتقدم',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'student_name', label: 'اسم الطالب الرباعي', type: 'student' },
        { name: 'national_id', label: 'رقم الهوية / الإقامة', type: 'text' },
        { name: 'birth_date', label: 'تاريخ الميلاد', type: 'date' },
        { name: 'target_grade', label: 'الصف المرشح له', type: 'text' },
        { name: 'previous_school', label: 'المدرسة السابقة / سبب التحديد', type: 'text' },
        { name: 'final_recommendation', label: 'التوصية النهائية', type: 'select', options: ['قبول في الصف المرشح', 'قبول في صف أدنى', 'قبول مع خطة دعم وعلاج', 'إحالة لإدارة التعليم'] },
      ],
    },
    {
      id: 'subjects_eval',
      title: 'ثانياً: نتائج اختبار تحديد المستوى في المواد الأساسية',
      type: 'table',
      columns: [
        { key: 'subject', label: 'المادة', type: 'text', width: '25%' },
        { key: 'score', label: 'الدرجة المكتسبة', type: 'text', width: '18%' },
        { key: 'level', label: 'التقدير', type: 'select', options: ['ممتاز', 'جيد جداً', 'جيد', 'مقبول', 'دون المستوى'], width: '20%' },
        { key: 'examiner', label: 'المعلم المختبِر', type: 'staff', width: '22%' },
        { key: 'notes', label: 'ملاحظات', type: 'text', width: '15%' },
      ],
      initialRows: 4,
    },
    {
      id: 'committee_decision',
      title: 'ثالثاً: قرار اللجنة والتوصيات',
      type: 'textarea',
      placeholder: 'بناءً على نتائج الاختبار التحريري والشفهي تقرر اللجنة...',
    },
  ],
  signatures: [
    { role: 'وكيل الشؤون التعليمية', key: 'vp_sig' },
    { role: 'الموجه الطلابي / عضو اللجنة', key: 'member_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_17_REFUSAL_TO_SIGN = {
  key: 'vp_17_refusal_to_sign',
  code: 'VP-17',
  title: 'محضر إثبات امتناع عن التوقيع أو الاستلام',
  subtitle: 'محضر نظامي محرّر أمام شاهدين لإثبات امتناع منسوب عن التوقيع أو استلام خطاب / مساءلة / تكليف',
  icon: 'gavel',
  isConfidential: true,
  subjectField: 'employee_name',
  sections: [
    {
      id: 'incident_info',
      title: 'أولاً: بيانات الواقعة والمنسوب',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'employee_name', label: 'اسم المنسوب', type: 'staff' },
        { name: 'job_title', label: 'الوظيفة / التخصص', type: 'text' },
        { name: 'document_type', label: 'نوع الوثيقة الممتنع عنها', type: 'select', options: ['مساءلة إدارية', 'لفت نظر خطي', 'خطاب تكليف / حصة انتظار', 'تعميم رسمي', 'محضر إداري آخر'] },
        { name: 'incident_time', label: 'وقت وتاريخ الواقعة', type: 'text', placeholder: 'مثال: الساعة 09:30 صباحاً' },
        { name: 'witness_1', label: 'الشاهد الأول', type: 'staff' },
        { name: 'witness_2', label: 'الشاهد الثاني', type: 'staff' },
      ],
    },
    {
      id: 'details',
      title: 'ثانياً: وقائع الامتناع عن التوقيع / الاستلام',
      type: 'textarea',
      placeholder: 'أنه في اليوم والتاريخ المحددين أعلاه، تم عرض الوثيقة المشار إليها على المذكور أعلاه، وقد امتنع عن الاستلام والتوقيع، وعليه حُرّر هذا المحضر بحضور الشاهدين...',
    },
  ],
  signatures: [
    { role: 'محرّر المحضر (وكيل المدرسة)', key: 'vp_sig' },
    { role: 'الشاهد الأول', key: 'w1_sig', nameField: 'witness_1' },
    { role: 'الشاهد الثاني', key: 'w2_sig', nameField: 'witness_2' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_18_ADMIN_SUMMONS = {
  key: 'vp_18_admin_summons',
  code: 'VP-18',
  title: 'إشعار استدعاء أو حضور لجلسة إدارية',
  subtitle: 'استدعاء رسمي لمنسوب أو ولي أمر لحضور جلسة مناقشة أو استيضاح إداري في موعد محدد',
  icon: 'outgoing_mail',
  isConfidential: false,
  subjectField: 'person_name',
  sections: [
    {
      id: 'summons_info',
      title: 'أولاً: بيانات الاستدعاء والموعد',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'person_type', label: 'صفة المستدعى', type: 'select', options: ['منسوب بالمدرسة', 'ولي أمر طالب', 'عضو لجنة'] },
        { name: 'person_name', label: 'الاسم', type: 'text' },
        { name: 'session_date', label: 'تاريخ الجلسة', type: 'date' },
        { name: 'session_time', label: 'وقت الجلسة', type: 'text', placeholder: 'مثال: 10:00 صباحاً' },
        { name: 'session_location', label: 'مكان الانعقاد', type: 'text', placeholder: 'مثال: مكتب وكيل المدرسة' },
        { name: 'summons_subject', label: 'موضوع الجلسة', type: 'text' },
      ],
    },
    {
      id: 'summons_body',
      title: 'ثانياً: تفاصيل الاستدعاء والمستندات المطلوبة',
      type: 'textarea',
      placeholder: 'نأمل حضوركم في الموعد والمكان المحددين أعلاه لمناقشة الموضوع المشار إليه مع إحضار ما يلزم من مستندات...',
    },
  ],
  signatures: [
    { role: 'وكيل المدرسة', key: 'vp_sig' },
    { role: 'توقيع المستلم بالعلم', key: 'receiver_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_19_VP_HANDOVER = {
  key: 'vp_19_vp_handover',
  code: 'VP-19',
  title: 'محضر تسليم واستلام المهام والعُهد بين الوكلاء',
  subtitle: 'توثيق انتقال السجلات والعُهد والملفات الإلكترونية والورقية عند التكليف أو الإجازة أو النقل',
  icon: 'swap_horiz',
  isConfidential: false,
  subjectField: 'handover_reason',
  sections: [
    {
      id: 'parties',
      title: 'أولاً: بيانات طرفي التسليم والاستلام',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'deliverer_name', label: 'الوكيل المسلّم', type: 'staff' },
        { name: 'receiver_name', label: 'الوكيل المستلم', type: 'staff' },
        { name: 'vp_track_scope', label: 'مسار الوكالة', type: 'select', options: ['الشؤون التعليمية', 'الشؤون المدرسية', 'شؤون الطلاب', 'وكالة شاملة'] },
        { name: 'handover_reason', label: 'سبب التسليم', type: 'select', options: ['إجازة رسمية', 'نقل / إنهاء تكليف', 'إعادة توزيع مهام', 'نهاية العام الدراسي'] },
      ],
    },
    {
      id: 'items_checklist',
      title: 'ثانياً: السجلات والملفات والعُهد المسلّمة',
      type: 'checklist',
      columns: [
        { key: 'handed', label: 'تم التسليم', type: 'radio' },
        { key: 'pending', label: 'قيد الاستكمال', type: 'radio' },
        { key: 'notes', label: 'ملاحظات / حالة الملف', type: 'text' },
      ],
      items: [
        'سجلات الدوام والانتظار والمناوبة والإشراف اليومي',
        'ملفات اللجان المدرسية ومحاضر الاجتماعات والخطط التشغيلية',
        'سجلات السلوك والمواظبة والاستئذان والتوجيه الطلابي',
        'بيانات وعُهد المنصات الإلكترونية (نور، مدرستي، فارس)',
        'العُهد المادية والمفاتيح والأجهزة المكتبية',
      ],
    },
    {
      id: 'handover_notes',
      title: 'ثالثاً: المعاملات المفتوحة والتوصيات',
      type: 'textarea',
      placeholder: 'بيان بأهم المعاملات الجارية التي تتطلب متابعة فورية من الوكيل المستلم...',
    },
  ],
  signatures: [
    { role: 'الوكيل المسلّم', key: 'deliv_sig', nameField: 'deliverer_name' },
    { role: 'الوكيل المستلم', key: 'recv_sig', nameField: 'receiver_name' },
    { role: 'مدير المدرسة (المعتمد)', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_22_EDUCATION_DEPT_REFERRAL = {
  key: 'vp_22_education_dept_referral',
  code: 'VP-22',
  title: 'نموذج إحالة ورفع معاملة لإدارة التعليم',
  subtitle: 'خطاب رسمي منظّم لرفع المعاملات الإدارية أو الصيانة أو الموارد البشرية إلى مكتب / إدارة التعليم',
  icon: 'forward_to_inbox',
  isConfidential: false,
  subjectField: 'referral_subject',
  sections: [
    {
      id: 'referral_meta',
      title: 'أولاً: بيانات الجهة المرفوع لها والمعاملة',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'target_department', label: 'الإدارة / القسم المعني', type: 'text', placeholder: 'مثال: إدارة المباني والصيانة / شؤون المعلمين' },
        { name: 'referral_subject', label: 'موضوع المعاملة', type: 'text' },
        { name: 'priority_level', label: 'درجة الأهمية', type: 'select', options: ['عادي', 'عاجل', 'عاجل جداً', 'سري وعاجل'] },
        { name: 'attachments_count', label: 'عدد المرفقات', type: 'number' },
      ],
    },
    {
      id: 'referral_body',
      title: 'ثانياً: عرض الموضوع والإجراءات المتخذة بالمدرسة',
      type: 'textarea',
      placeholder: 'سعادة مدير ... حفظه الله، السلام عليكم ورحمة الله وبركاته، نرفع لسعادتكم المعاملة المشار إليها أعلاه متضمنة الإجراءات المتخذة من قبل المدرسة...',
    },
    {
      id: 'requested_action',
      title: 'ثالثاً: المطلوب من إدارة التعليم',
      type: 'textarea',
      placeholder: 'نأمل التوجيه بما ترونه مناسباً حيال...',
    },
  ],
  signatures: [
    { role: 'معد المعاملة (وكيل المدرسة)', key: 'vp_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

export const VP_27_POSITIVE_BEHAVIOR = {
  key: 'vp_27_positive_behavior',
  code: 'VP-27',
  title: 'رصد الحالات الإيجابية والتميز الفوري للطلاب',
  subtitle: 'توثيق المبادرات الطلابية والسلوك الإيجابي والتميز الدراسي والأخلاقي لتعزيزه ومنح نقاط التميز',
  icon: 'workspace_premium',
  isConfidential: false,
  subjectField: 'period_label',
  sections: [
    {
      id: 'header_info',
      title: 'أولاً: بيانات فترة الرصد',
      type: 'fields',
      columns: 2,
      fields: [
        { name: 'period_label', label: 'الأسبوع / الشهر', type: 'text', placeholder: 'مثال: الأسبوع الخامس' },
        { name: 'supervisor_name', label: 'الوكيل / المشرف الراصد', type: 'staff' },
        { name: 'recognition_channel', label: 'آلية التكريم المقترحة', type: 'select', options: ['تكريم بالإذاعة الصباحية', 'شهادة شكر وإشعار ولي الأمر', 'نقاط سلوك إيجابي بنور', 'لوحة الشرف المدرسية'] },
        { name: 'total_students', label: 'عدد الطلاب المرصودين', type: 'number' },
      ],
    },
    {
      id: 'positive_cases',
      title: 'ثانياً: سجل الطلاب المتميزين والسلوك الإيجابي',
      type: 'table',
      columns: [
        { key: 'student_name', label: 'اسم الطالب', type: 'student', width: '24%' },
        { key: 'grade_class', label: 'الصف / الفصل', type: 'text', width: '14%' },
        { key: 'behavior_type', label: 'مجال التميز', type: 'select', options: ['انضباط ومواظبة', 'تفوق دراسي', 'أمانة ومبادرة', 'عمل تطوعي', 'موهبة وإبداع'], width: '18%' },
        { key: 'points', label: 'النقاط', type: 'text', width: '10%' },
        { key: 'description', label: 'وصف الموقف الإيجابي والتعزيز', type: 'text', width: '34%' },
      ],
      initialRows: 4,
    },
  ],
  signatures: [
    { role: 'وكيل شؤون الطلاب', key: 'vp_sig' },
    { role: 'الموجه الطلابي', key: 'counselor_sig' },
    { role: 'مدير المدرسة', key: 'principal_sig', defaultToPrincipal: true },
  ],
};

// ==================== توزيع النماذج الـ 35 على الصفحات الثمانية للوكيل ====================

// 1. الشؤون التعليمية — المتابعة الصفية والمناوبة (6 نماذج)
export const VP_ACADEMIC_SUPERVISION_SCHEMAS = [
  byKey('form_38_weekly_waiting_schedule'),
  byKey('form_33_daily_supervision_log'),
  byKey('form_02_classroom_visit'),
  byKey('form_30_noor_madrasati_data'),
  byKey('form_47_professional_dev_plc'),
  byKey('form_01_operational_performance'),
].filter(Boolean);

// 2. الشؤون التعليمية — الاختبارات والكنترول والدرجات (7 نماذج)
export const VP_ACADEMIC_EXAMS_SCHEMAS = [
  byKey('form_26_exams_control_committee'),
  VP_08_OPEN_EXAM_ENVELOPES,
  VP_09_EXAM_DAILY_ABSENCE,
  VP_10_ANSWER_SHEETS_HANDOVER,
  VP_11_CONTROL_ROOM_HANDOVER,
  VP_12_GRADE_MODIFICATION,
  VP_13_PLACEMENT_TEST,
].filter(Boolean);

// 3. الشؤون المدرسية — الدوام والمساءلات الإدارية (6 نماذج)
export const VP_SCHOOL_ATTENDANCE_SCHEMAS = [
  byKey('form_21_daily_duty_books'),
  byKey('form_41_official_letter_draft'),
  byKey('form_37_confidential_accountability'),
  VP_17_REFUSAL_TO_SIGN,
  VP_18_ADMIN_SUMMONS,
  VP_19_VP_HANDOVER,
].filter(Boolean);

// 4. الشؤون المدرسية — العُهد والمبنى والصيانة (3 نماذج)
export const VP_SCHOOL_CUSTODY_SCHEMAS = [
  byKey('form_22_custody_handover'),
  byKey('form_48_preventive_maintenance'),
  VP_22_EDUCATION_DEPT_REFERRAL,
].filter(Boolean);

// 5. شؤون الطلاب — السلوك والمواظبة والاستئذان (4 نماذج)
export const VP_STUDENT_BEHAVIOR_SCHEMAS = [
  byKey('form_04_behavior_attendance'),
  byKey('form_32_guidance_protection'),
  byKey('form_44_early_dismissal_log'),
  byKey('form_05_case_study_intervention'),
].filter(Boolean);

// 6. شؤون الطلاب — التميز والأندية والمسابقات (4 نماذج)
export const VP_STUDENT_ACTIVITIES_SCHEMAS = [
  VP_27_POSITIVE_BEHAVIOR,
  byKey('form_59a_parent_consents'),
  byKey('form_36_volunteering_initiatives'),
  byKey('form_08_gifted_enrichment'),
].filter(Boolean);

// 7. الخطط والتعاميم — الخطط التشغيلية والتحسين (3 نماذج)
export const VP_PLANS_SCHEMAS = [
  byKey('form_24_operational_plan_matrix'),
  byKey('form_53_nafis_discipline_report'),
  byKey('form_19_safety_evacuation'),
].filter(Boolean);

// 8. الخطط والتعاميم — التعاميم والبرامج النوعية (2 نموذجان)
export const VP_CIRCULARS_PROGRAMS_SCHEMAS = [
  byKey('form_15_correspondence_log'),
  byKey('form_06_activity_plan_eval'),
].filter(Boolean);

export const ALL_VP_SCHEMAS = [
  ...VP_ACADEMIC_SUPERVISION_SCHEMAS,
  ...VP_ACADEMIC_EXAMS_SCHEMAS,
  ...VP_SCHOOL_ATTENDANCE_SCHEMAS,
  ...VP_SCHOOL_CUSTODY_SCHEMAS,
  ...VP_STUDENT_BEHAVIOR_SCHEMAS,
  ...VP_STUDENT_ACTIVITIES_SCHEMAS,
  ...VP_PLANS_SCHEMAS,
  ...VP_CIRCULARS_PROGRAMS_SCHEMAS,
];
