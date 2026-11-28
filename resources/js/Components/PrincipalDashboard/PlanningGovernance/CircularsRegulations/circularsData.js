export const CIRCULAR_CATEGORIES = [
  'تعميم إداري',
  'تعميم تعليمي',
  'لائحة تنظيمية',
  'توجيه وزاري',
];

export const TARGET_AUDIENCES = [
  'جميع منسوبي المدرسة',
  'المعلمون',
  'الإداريون',
  'الوكلاء',
  'المرشدون الطلابيون',
];

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const INITIAL_CIRCULARS = [
  {
    id: 'cir-1',
    referenceNumber: '48/102',
    title: 'تنظيم الدوام المدرسي والاصطفاف الصباحي للفصل الدراسي الأول',
    category: 'تعميم إداري',
    targetAudience: 'جميع منسوبي المدرسة',
    issueDate: '1448/01/05',
    content:
      'نأمل من جميع منسوبي المدرسة الالتزام بالحضور قبل بداية الاصطفاف الصباحي بمدة لا تقل عن 15 دقيقة، وتفعيل الإذاعة المدرسية وتحية العلم وفق الجدول المعتمد.',
    attachments: [
      { id: 'att-1', name: 'جدول_المناوبة_والإشراف_1448.pdf', size: 245760, type: 'application/pdf', url: null },
    ],
  },
  {
    id: 'cir-2',
    referenceNumber: '48/115',
    title: 'لائحة تقويم الطالب والدليل التفسيري المحدّث',
    category: 'لائحة تنظيمية',
    targetAudience: 'المعلمون',
    issueDate: '1448/01/12',
    content: '',
    attachments: [
      { id: 'att-2', name: 'لائحة_تقويم_الطالب_المحدثة.pdf', size: 1184200, type: 'application/pdf', url: null },
      { id: 'att-3', name: 'ملخص_توزيع_الدرجات.docx', size: 94200, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', url: null },
    ],
  },
  {
    id: 'cir-3',
    referenceNumber: '48/124',
    title: 'تفعيل منصة مدرستي وإدخال الخطط الأسبوعية',
    category: 'تعميم تعليمي',
    targetAudience: 'المعلمون',
    issueDate: '1448/01/18',
    content:
      'يرجى من جميع المعلمين استكمال إعداد الدروس والواجبات الإثرائية عبر منصة مدرستي قبل نهاية دوام يوم الخميس من كل أسبوع، والمتابعة الدورية مع وكيل الشؤون التعليمية.',
    attachments: [],
  },
];
