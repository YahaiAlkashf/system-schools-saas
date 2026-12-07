import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  AcademicCapIcon,
  CalendarDaysIcon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  Cog6ToothIcon,
  SunIcon,
  TableCellsIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { resolveVpTrackLabel } from '../Common/Header';

const QUICK_LINKS = [
  {
    href: '/vice-principal/timetable',
    title: 'توزيع حصص الانتظار',
    desc: 'إسناد حصص الانتظار اليومية واستعراض الجداول',
    Icon: TableCellsIcon,
  },
  {
    href: '/vice-principal/calendar',
    title: 'التقويم الدراسي',
    desc: 'متابعة الإجازات والاختبارات والفعاليات المدرسية',
    Icon: CalendarDaysIcon,
  },
  {
    href: '/vice-principal/staff/students',
    title: 'دليل الطلاب والفصول',
    desc: 'البحث السريع في بيانات الطلاب وأولياء الأمور',
    Icon: UsersIcon,
  },
  {
    href: '/vice-principal/settings',
    title: 'التوقيع اليدوي',
    desc: 'حفظ توقيعك الرسمي لإدراجه في المعاملات والنماذج',
    Icon: Cog6ToothIcon,
  },
];

export default function VicePrincipalHomeWorkspace({ stats }) {
  const { props } = usePage();
  const user = props.auth?.user;
  const trackLabel = resolveVpTrackLabel(user?.vice_principal?.vp_track);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    axios
      .get('/vice-principal/calendar/summary', { headers: { Accept: 'application/json' } })
      .then((res) => setSummary(res.data.summary))
      .catch(() => {});
  }, []);

  const cards = [
    {
      href: '/vice-principal/staff/students',
      label: 'إجمالي الطلاب',
      value: stats?.students_count ?? 0,
      sub: `${stats?.classrooms_count ?? 0} فصول دراسية`,
      Icon: UsersIcon,
      accent: 'text-[#1B5E4B] dark:text-[#7AC7AE] bg-[#EEF5F2] dark:bg-[#1F332C]',
    },
    {
      href: '/vice-principal/staff/teachers',
      label: 'المعلمون',
      value: stats?.teachers_count ?? 0,
      sub: 'كادر تعليمي نشط',
      Icon: AcademicCapIcon,
      accent: 'text-[#1F3A5F] dark:text-[#93C5FD] bg-[#EEF2F7] dark:bg-[#1E293B]',
    },
    {
      href: '/vice-principal/timetable',
      label: 'حصص الانتظار اليوم',
      value: stats?.today_waitings_count ?? 0,
      sub: 'التوزيع اليومي للانتظار',
      Icon: ClockIcon,
      accent: 'text-[#B45309] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#451A03]/40',
    },
    {
      href: '/vice-principal/approvals',
      label: 'معاملات بانتظار الاعتماد',
      value: stats?.my_pending_count ?? 0,
      sub:
        (stats?.my_returned_count ?? 0) > 0
          ? `${stats.my_returned_count} معاملة مُعادة للتعديل`
          : 'لا توجد معاملات مُعادة',
      Icon: ClipboardDocumentCheckIcon,
      accent: 'text-[#6D28D9] dark:text-[#C4B5FD] bg-[#F5F3FF] dark:bg-[#2E1065]/40',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            مرحباً بك، {user?.name}
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            {trackLabel} — {user?.school?.name || 'إدارة المدرسة'}
          </p>
        </div>
        <Link
          href="/vice-principal/timetable"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold hover:bg-[#DCECE5] transition-colors self-start sm:self-auto"
        >
          <ClockIcon className="w-4 h-4" />
          <span>توزيع حصص الانتظار اليوم</span>
        </Link>
      </div>

      {/* Live KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map(({ href, label, value, sub, Icon, accent }) => (
          <Link
            key={label}
            href={href}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] rounded-lg p-4 flex items-start justify-between gap-3 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                {label}
              </div>
              <div className="text-2xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-1 font-mono">
                {value}
              </div>
              <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1 truncate">
                {sub}
              </div>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Compact Academic Calendar Summary */}
      {summary?.is_synced && (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] font-semibold">
              <CalendarDaysIcon className="w-4 h-4 text-[#1B5E4B]" />
              <span>الوضع الدراسي الحالي</span>
            </div>
            <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1">
              {summary.current_term}
            </div>
            {summary.current_week && (
              <div className="text-xs font-semibold text-[#1B5E4B] mt-0.5">
                الأسبوع الدراسي ({summary.current_week})
              </div>
            )}
          </div>

          <div className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] font-semibold">
              <SunIcon className="w-4 h-4 text-[#1B5E4B]" />
              <span>أقرب إجازة قادمة</span>
            </div>
            <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1 truncate">
              {summary.next_holiday ? summary.next_holiday.title : 'لا توجد إجازات قادمة'}
            </div>
            {summary.next_holiday && (
              <div className="text-xs font-semibold text-[#1B5E4B] mt-0.5">
                بعد {summary.next_holiday.days_remaining} يوم ({summary.next_holiday.start_date})
              </div>
            )}
          </div>

          <div className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] font-semibold">
              <AcademicCapIcon className="w-4 h-4 text-[#1F3A5F]" />
              <span>أقرب موعد اختبارات</span>
            </div>
            <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1 truncate">
              {summary.next_exam ? summary.next_exam.title : 'لا توجد اختبارات قادمة'}
            </div>
            {summary.next_exam && (
              <div className="text-xs font-semibold text-[#1F3A5F] mt-0.5">
                بعد {summary.next_exam.days_remaining} يوم ({summary.next_exam.date})
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {QUICK_LINKS.map(({ href, title, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] rounded-lg p-4 transition-all group flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] group-hover:text-[#1B5E4B]">
                {title}
              </div>
              <p className="text-[11.5px] text-[#5A6577] dark:text-[#9AA3AF] leading-5 mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
