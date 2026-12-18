import { useLayoutEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

const SIDEBAR_SCROLL_KEY = 'principal_sidebar_scroll_top';
let savedSidebarScrollTop = 0;

const STAFF_LINKS = [
  { href: '/principal/staff/vice-principals', label: 'الوكلاء', icon: 'badge' },
  { href: '/principal/staff/counselors', label: 'المرشدون الطلابيون', icon: 'support_agent' },
  { href: '/principal/staff/admin-staff', label: 'الإداريون', icon: 'admin_panel_settings' },
  { href: '/principal/staff/teachers', label: 'المعلمون', icon: 'school' },
  { href: '/principal/staff/students', label: 'الطلاب', icon: 'groups' },
];

const PLANNING_GOVERNANCE_LINKS = [
  { href: '/principal/excellence', label: 'التميز المؤسسي والتقويم الذاتي', icon: 'workspace_premium' },
  { href: '/principal/evidence-matrix', label: 'مصفوفة الشواهد و23 مؤشراً مبتكراً', icon: 'grid_on' },
  { href: '/principal/platforms-hub', label: 'المنصات الرسمية ومختبر 2030', icon: 'public' },
  { href: '/principal/meetings-room', label: 'غرفة الاجتماعات الافتراضية', icon: 'video_call' },
  { href: '/principal/planning-governance/operational-plan', label: 'الخطة التشغيلية', icon: 'event_available' },
  { href: '/principal/planning-governance/councils-committees', label: 'المجالس واللجان', icon: 'diversity_3' },
  { href: '/principal/planning-governance/circulars-regulations', label: 'التعاميم واللوائح', icon: 'gavel' },
  { href: '/principal/planning-governance/meetings-quality', label: 'المحاضر والتقويم الذاتي', icon: 'verified' },
];

const TEACHING_LEARNING_LINKS = [
  { href: '/principal/smart-exams', label: 'الاختبارات والتصحيح الذكي', icon: 'quiz' },
  { href: '/principal/curriculum-portal', label: 'بوابة المناهج والخطط الفصلية', icon: 'menu_book' },
  { href: '/principal/digital-library', label: 'المكتبة الرقمية ومستودع المعرفة', icon: 'local_library' },
  { href: '/principal/qudurat-academy', label: 'أكاديمية القدرات والتحصيلي', icon: 'workspace_premium' },
  { href: '/principal/early-childhood', label: 'مختبر الطفولة المبكرة الحسي', icon: 'child_care' },
  { href: '/principal/specialized-labs', label: 'المختبرات التخصصية (IELTS/علمي/مهني)', icon: 'biotech' },
  { href: '/principal/teaching-learning/timetable-waiting', label: 'الجدول وحصص الانتظار', icon: 'calendar_month' },
  { href: '/principal/teaching-learning/curriculum-resources', label: 'الخطط والمناهج والمصادر', icon: 'science' },
  { href: '/principal/teaching-learning/achievement-exams', label: 'الاختبارات والتحصيل والعلاجية', icon: 'analytics' },
];

const HUMAN_RESOURCES_LINKS = [
  { href: '/principal/professional-bag', label: 'حقيبة بداية العام والتطوير المهني', icon: 'work_history' },
  { href: '/principal/hr-payroll', label: 'الموارد البشرية والمسيرات المالية', icon: 'request_quote' },
  { href: '/principal/training-hall', label: 'قاعة التدريب الإلكتروني', icon: 'cast_for_education' },
  { href: '/principal/human-resources/performance-visits', label: 'الأداء والزيارات الصفية', icon: 'co_present' },
  { href: '/principal/human-resources/training-plc', label: 'التدريب ومجتمعات التعلم', icon: 'groups_2' },
  { href: '/principal/human-resources/staff-affairs', label: 'التشكيلات وشؤون الموظفين', icon: 'badge' },
];

const FINANCE_FACILITIES_LINKS = [
  { href: '/principal/finance/operations', label: 'الميزانية والعمليات المالية', icon: 'payments' },
  { href: '/principal/school-fund-axes', label: 'الصندوق المدرسي (17 محوراً)', icon: 'account_balance' },
  { href: '/principal/finance/assets', label: 'جرد الأصول والعُهد (QR)', icon: 'qr_code_2' },
  { href: '/principal/finance-facilities/budget-custody', label: 'نماذج الميزانية والعهد', icon: 'account_balance_wallet' },
  { href: '/principal/finance-facilities/building-maintenance', label: 'الصيانة وجاهزية المبنى', icon: 'build' },
  { href: '/principal/finance-facilities/safety-emergency', label: 'الأمن والسلامة والطوارئ', icon: 'fire_extinguisher' },
  { href: '/principal/finance-facilities/canteen', label: 'المقصف المدرسي', icon: 'storefront' },
];

const STUDENT_AFFAIRS_LINKS = [
  { href: '/principal/daily-operations', label: 'غرفة العمليات اليومية والحاكم AI', icon: 'speed' },
  { href: '/principal/early-warning', label: 'نظام نَبِّهْ للإنذار المبكر', icon: 'warning' },
  { href: '/principal/family-irtiqaa', label: 'المستشار الأسري «ارتقاء»', icon: 'family_restroom' },
  { href: '/principal/student-care', label: 'التطوع 40س والعيادة والدمج IEP', icon: 'volunteer_activism' },
  { href: '/principal/school-media', label: 'الإعلام المدرسي والاتصال', icon: 'newspaper' },
  { href: '/principal/radio', label: 'الإذاعة المدرسية الذكية', icon: 'campaign' },
  { href: '/principal/student-affairs/behavior-attendance', label: 'السلوك والمواظبة والانضباط', icon: 'gavel' },
  { href: '/principal/student-affairs/guidance-care', label: 'التوجيه والرعاية الصحية', icon: 'medical_services' },
  { href: '/principal/student-affairs/activities', label: 'الأنشطة غير الصفية', icon: 'celebration' },
  { href: '/principal/student-affairs/community-partnership', label: 'شراكة الأسرة والمجتمع', icon: 'diversity_1' },
];

export default function Sidebar() {
  const { url, props } = usePage();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const pendingApprovalsCount = props.notifications?.pending_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const schoolMeta = [user?.school?.stage, user?.school?.city].filter(Boolean).join(' - ') || 'الإدارة المدرسية';

  const isStaffSection = url.startsWith('/principal/staff');
  const isPlanningSection = url.startsWith('/principal/planning-governance') || url.startsWith('/principal/excellence') || url.startsWith('/principal/evidence-matrix') || url.startsWith('/principal/meetings-room') || url.startsWith('/principal/platforms-hub');
  const isTeachingSection = url.startsWith('/principal/teaching-learning') || url.startsWith('/principal/curriculum-portal') || url.startsWith('/principal/smart-exams') || url.startsWith('/principal/digital-library') || url.startsWith('/principal/qudurat-academy') || url.startsWith('/principal/early-childhood') || url.startsWith('/principal/specialized-labs');
  const isHrSection = url.startsWith('/principal/human-resources') || url.startsWith('/principal/training-hall') || url.startsWith('/principal/hr-payroll') || url.startsWith('/principal/professional-bag');
  const isFinanceSection = url.startsWith('/principal/finance-facilities') || url.startsWith('/principal/finance/') || url.startsWith('/principal/school-fund-axes');
  const isStudentAffairsSection = url.startsWith('/principal/student-affairs') || url.startsWith('/principal/radio') || url.startsWith('/principal/student-care') || url.startsWith('/principal/early-warning') || url.startsWith('/principal/school-media') || url.startsWith('/principal/family-irtiqaa') || url.startsWith('/principal/daily-operations');
  const [staffOpen, setStaffOpen] = useState(isStaffSection);
  const [planningOpen, setPlanningOpen] = useState(isPlanningSection);
  const [teachingOpen, setTeachingOpen] = useState(isTeachingSection);
  const [hrOpen, setHrOpen] = useState(isHrSection);
  const [financeOpen, setFinanceOpen] = useState(isFinanceSection);
  const [studentAffairsOpen, setStudentAffairsOpen] = useState(isStudentAffairsSection);
  const asideRef = useRef(null);

  useLayoutEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    let target = savedSidebarScrollTop;
    if (!target) {
      try {
        target = Number(sessionStorage.getItem(SIDEBAR_SCROLL_KEY) || 0);
      } catch {
        target = 0;
      }
    }
    if (target > 0) {
      el.scrollTop = target;
    }
  }, [url]);

  const handleSidebarScroll = (e) => {
    const top = e.currentTarget.scrollTop;
    savedSidebarScrollTop = top;
    try {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(top));
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <aside
      ref={asideRef}
      onScroll={handleSidebarScroll}
      className="fixed right-0 top-0 h-screen w-64 bg-white dark:bg-[#1C2024] border-l border-[#E2E6EC] dark:border-[#2B3036] z-40 flex flex-col justify-between overflow-y-auto transition-colors duration-200"
    >
      <div className="flex flex-col">
        {/* School Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white text-[20px]">account_balance</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate" title={schoolName}>
                {schoolName}
              </span>
              <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">
                {schoolMeta}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link
            href="/principal/dashboard"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url === '/principal/dashboard'
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span>الرئيسية</span>
          </Link>

          <Link
            href="/principal/toolkits"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/toolkits')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">work_history</span>
            <span>إدارة الحقائب والصلاحيات</span>
          </Link>

          <Link
            href="/principal/calendar"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/calendar')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">calendar_month</span>
            <span>التقويم الدراسي</span>
          </Link>

          <Link
            href="/principal/timetable"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/timetable')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">table_chart</span>
            <span>الجدول المدرسي والانتظار</span>
          </Link>

          <Link
            href="/principal/labs-resources"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/labs-resources')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">science</span>
            <span>المعامل ومصادر التعلم</span>
          </Link>

          <Link
            href="/principal/approvals"
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/approvals')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-[18px]">approval</span>
              <span className="truncate">طلبات بانتظار الاعتماد</span>
            </span>
            {pendingApprovalsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#B45309] dark:bg-[#D97706] text-white text-[10px] font-bold leading-none shrink-0">
                {pendingApprovalsCount}
              </span>
            )}
          </Link>

          <Link
            href="/principal/ihsan"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/ihsan')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">volunteer_activism</span>
            <span>منصة إحسان المدرسية</span>
          </Link>

          <Link
            href="/principal/whatsapp"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/whatsapp')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
            <span>واتساب المدرسة (QR)</span>
          </Link>

          <Link
            href="/principal/ai-assistant"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/ai-assistant')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>مساعد الذكاء الاصطناعي</span>
          </Link>

          {/* School Staff Group */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setStaffOpen(!staffOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isStaffSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">people_outline</span>
                <span>منسوبي المدرسة</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  staffOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {staffOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {STAFF_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {/* Task Assignments (توزيع المهام والتكاليف) */}
          <Link
            href="/principal/task-assignments"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/task-assignments')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">assignment</span>
            <span>توزيع المهام والتكاليف</span>
          </Link>

          {/* Custom Form Templates Builder (المسودات المخصصة) */}
          <Link
            href="/principal/custom-forms"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/custom-forms')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">post_add</span>
            <span>المسودات المخصصة</span>
          </Link>

          {/* Planning & Governance Group (التخطيط والحوكمة) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setPlanningOpen(!planningOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isPlanningSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">policy</span>
                <span>التخطيط والحوكمة</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  planningOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {planningOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {PLANNING_GOVERNANCE_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Teaching & Learning Group (التعليم والتعلم) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setTeachingOpen(!teachingOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isTeachingSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">menu_book</span>
                <span>التعليم والتعلم</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  teachingOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {teachingOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {TEACHING_LEARNING_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Human Resources Group (الموارد البشرية) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setHrOpen(!hrOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isHrSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">work_outline</span>
                <span>الموارد البشرية</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  hrOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {hrOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {HUMAN_RESOURCES_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Finance & Facilities Group (الشؤون المالية والمرافق) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setFinanceOpen(!financeOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isFinanceSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">account_balance_wallet</span>
                <span>الشؤون المالية والمرافق</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  financeOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {financeOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {FINANCE_FACILITIES_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Student Affairs & Activities Group (شؤون الطلاب والأنشطة) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setStudentAffairsOpen(!studentAffairsOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isStudentAffairsSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">event_note</span>
                <span>شؤون الطلاب والأنشطة</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  studentAffairsOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {studentAffairsOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {STUDENT_AFFAIRS_LINKS.map((item) => {
                  const isActive = url.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                        isActive
                          ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                          : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Footer Settings & Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
        <Link
          href="/principal/settings"
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
            url.startsWith('/principal/settings')
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>الإعدادات والتوقيع والختم</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>تسجيل الخروج</span>
        </Link>
      </div>
    </aside>
  );
}
