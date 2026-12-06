import { Head, Link, usePage } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArchiveBoxIcon,
  ArrowUturnLeftIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  CheckBadgeIcon,
  ClockIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  PencilSquareIcon,
  SunIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';

export default function Dashboard({ track, stats, calendar, shortcuts }) {
  const { props } = usePage();
  const user = props.auth?.user;

  const statCards = [
    {
      href: '/vice-principal/staff',
      label: 'الطلاب',
      value: stats?.students_count ?? 0,
      sub: `${stats?.classrooms_count ?? 0} فصلاً دراسياً`,
      Icon: UsersIcon,
      accent: 'text-[#1B5E4B] dark:text-[#7AC7AE] bg-[#EEF5F2] dark:bg-[#1F332C]',
    },
    {
      href: '/vice-principal/staff',
      label: 'المعلمون',
      value: stats?.teachers_count ?? 0,
      sub: `${stats?.timetable_entries_count ?? 0} حصة موزّعة في الجدول`,
      Icon: AcademicCapIcon,
      accent: 'text-[#1F3A5F] dark:text-[#93C5FD] bg-[#EEF2F7] dark:bg-[#1E293B]',
    },
    {
      href: '/vice-principal/timetable',
      label: 'الفصول الدراسية',
      value: stats?.classrooms_count ?? 0,
      sub: 'فصول مسجلة في الجدول المدرسي',
      Icon: BuildingOffice2Icon,
      accent: 'text-[#6D28D9] dark:text-[#C4B5FD] bg-[#F5F3FF] dark:bg-[#2E1065]/40',
    },
    {
      href: '/vice-principal/timetable',
      label: 'حصص الانتظار اليوم',
      value: stats?.today_waitings_count ?? 0,
      sub: 'حصص مسندة لهذا اليوم',
      Icon: ClockIcon,
      accent: 'text-[#B45309] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#451A03]/40',
    },
    {
      href: '/vice-principal/approvals',
      label: 'قيد الإعداد والمتابعة',
      value: stats?.in_progress_count ?? 0,
      sub: 'مسودات وسجلات تحت التنفيذ',
      Icon: PencilSquareIcon,
      accent: 'text-[#0F766E] dark:text-[#5EEAD4] bg-[#ECFDF5] dark:bg-[#042F2E]/50',
    },
    {
      href: '/vice-principal/approvals',
      label: 'بانتظار اعتماد المدير',
      value: stats?.pending_approval_count ?? 0,
      sub: 'نماذج مرفوعة ولم تُعتمد بعد',
      Icon: PaperAirplaneIcon,
      accent: 'text-[#1D4ED8] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/50',
    },
    {
      href: '/vice-principal/approvals',
      label: 'مُعاد للتعديل',
      value: stats?.returned_count ?? 0,
      sub: 'بانتظار ملاحظاتك وتعديلك',
      Icon: ArrowUturnLeftIcon,
      accent: 'text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#450A0A]/40',
    },
    {
      href: '/vice-principal/approvals',
      label: 'معتمد',
      value: stats?.approved_count ?? 0,
      sub: 'نماذج موقّعة ومعتمدة',
      Icon: CheckBadgeIcon,
      accent: 'text-[#15803D] dark:text-[#86EFAC] bg-[#F0FDF4] dark:bg-[#052E16]/50',
    },
  ];

  const extraCounters = [
    { label: 'مغلق ومحفوظ', value: stats?.archived_count ?? 0, Icon: ArchiveBoxIcon },
    { label: 'محال إلى إدارة التعليم', value: stats?.referred_count ?? 0, Icon: PaperAirplaneIcon },
    { label: 'سجلاتي في المدرسة', value: stats?.my_records_count ?? 0, Icon: DocumentTextIcon },
  ];

  return (
    <VicePrincipalLayout>
      <Head title="لوحة تحكم وكيل المدرسة" />

      {/* Welcome Banner */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">مرحباً بك، {user?.name}</h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            {track?.title || 'وكيل المدرسة'} — {user?.school?.name || 'إدارة المدرسة'}
          </p>
        </div>
        <Link
          href="/vice-principal/timetable"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold hover:bg-[#DCECE5] transition-colors self-start sm:self-auto"
        >
          <CalendarDaysIcon className="w-4 h-4" />
          <span>الجدول وحصص الانتظار</span>
        </Link>
      </div>

      {/* Live school statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {statCards.map(({ href, label, value, sub, Icon, accent }) => (
          <Link
            key={label}
            href={href}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-4 transition-colors flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">{label}</div>
              <div className="text-2xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-1 font-mono">{value}</div>
              <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1 truncate">{sub}</div>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Extra counters */}
      <div className="flex flex-wrap items-center gap-2">
        {extraCounters.map(({ label, value, Icon }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[11.5px] font-semibold text-[#4A5568] dark:text-[#CBD5E1]"
          >
            <Icon className="w-3.5 h-3.5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>{label}</span>
            <span className="font-mono text-[#1A202C] dark:text-[#ECEFF4]">{value}</span>
          </span>
        ))}
      </div>

      {/* Smart Academic Calendar Widget */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ملخص التقويم الدراسي {calendar?.academic_year ? `(${calendar.academic_year})` : ''}
            </h2>
          </div>
          {calendar?.region_label && (
            <span className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">{calendar.region_label}</span>
          )}
        </div>

        {!calendar?.is_synced ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-dashed border-[#CBD5E1] dark:border-[#3A414A]">
            <div className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">
              لم تتم مزامنة التقويم الدراسي بعد، فالأسبوع الدراسي والعد التنازلي للإجازات والاختبارات تظهر بعد المزامنة.
            </div>
            <Link
              href="/vice-principal/calendar"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold"
            >
              <span>عرض التقويم</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] dark:text-[#9AA3AF] font-semibold">
                  <CalendarDaysIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                  <span>الوضع الدراسي الحالي</span>
                </div>
                <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1">{calendar.current_term}</div>
                {calendar.current_week && (
                  <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] mt-0.5">
                    الأسبوع الدراسي ({calendar.current_week})
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] dark:text-[#9AA3AF] font-semibold">
                  <SunIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                  <span>أقرب إجازة قادمة</span>
                </div>
                {calendar.next_holiday ? (
                  <>
                    <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1 truncate">
                      {calendar.next_holiday.title}
                    </div>
                    <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] mt-0.5">
                      بعد {calendar.next_holiday.days_remaining} يوم ({calendar.next_holiday.start_date})
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#7A869A] mt-1">لا توجد إجازات قادمة</div>
                )}
              </div>

              <div className="p-3.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] dark:text-[#9AA3AF] font-semibold">
                  <AcademicCapIcon className="w-4 h-4 text-[#1F3A5F] dark:text-[#93C5FD]" />
                  <span>أقرب موعد اختبارات</span>
                </div>
                {calendar.next_exam ? (
                  <>
                    <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1 truncate">
                      {calendar.next_exam.title}
                    </div>
                    <div className="text-xs font-semibold text-[#1F3A5F] dark:text-[#93C5FD] mt-0.5">
                      بعد {calendar.next_exam.days_remaining} يوم ({calendar.next_exam.date})
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#7A869A] mt-1">لا توجد اختبارات قادمة</div>
                )}
              </div>
            </div>

            {calendar.upcoming_events?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">أقرب الأحداث والمناسبات القادمة</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {calendar.upcoming_events.slice(0, 4).map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] text-xs"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                        <span className="truncate">{event.title}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                        {event.days_remaining === 0 ? 'اليوم' : `بعد ${event.days_remaining} يوم`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Daily shortcuts: the forms this vice principal uses most */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">اختصارات العمل اليومي</h2>
          <Link href="/vice-principal/approvals" className="text-[11.5px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
            كل المعاملات
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {shortcuts?.map((shortcut) => (
            <Link
              key={shortcut.form_key}
              href={`/vice-principal/forms/${shortcut.form_key}`}
              className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-4 transition-all group flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
                <DocumentTextIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] group-hover:text-[#1B5E4B] dark:group-hover:text-[#7AC7AE] line-clamp-2">
                  {shortcut.title}
                </div>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">
                  {shortcut.is_used ? `${shortcut.count} سجل في مدرستك` : 'لم يُستخدم بعد'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </VicePrincipalLayout>
  );
}
