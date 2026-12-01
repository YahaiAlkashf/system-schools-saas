import { Link } from '@inertiajs/react';
import {
  AcademicCapIcon,
  BriefcaseIcon,
  ClipboardDocumentCheckIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

export default function DashboardStatsStrip({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      href: '/principal/staff/students',
      label: 'إجمالي الطلاب',
      value: stats.students_count,
      sub: `${stats.classrooms_count} فصول دراسية`,
      Icon: UsersIcon,
      accent: 'text-[#1B5E4B] dark:text-[#7AC7AE] bg-[#EEF5F2] dark:bg-[#1F332C]',
    },
    {
      href: '/principal/staff/teachers',
      label: 'المعلمون',
      value: stats.teachers_count,
      sub: `${stats.timetable_entries_count} حصة موزّعة في الجدول`,
      Icon: AcademicCapIcon,
      accent: 'text-[#1F3A5F] dark:text-[#93C5FD] bg-[#EEF2F7] dark:bg-[#1E293B]',
    },
    {
      href: '/principal/staff/vice-principals',
      label: 'الهيئة الإدارية والإشرافية',
      value: stats.admin_team_total,
      sub: `${stats.vice_principals_count} وكلاء • ${stats.counselors_count} مرشدين • ${stats.admin_staff_count} إداريين`,
      Icon: BriefcaseIcon,
      accent: 'text-[#6D28D9] dark:text-[#C4B5FD] bg-[#F5F3FF] dark:bg-[#2E1065]/40',
    },
    {
      href: '/principal/timetable',
      label: 'السجلات والانتظار',
      value: stats.records_total,
      sub:
        stats.today_waitings_count > 0
          ? `${stats.today_waitings_count} حصص انتظار مسندة اليوم`
          : 'لا توجد حصص انتظار اليوم',
      Icon: ClipboardDocumentCheckIcon,
      accent: 'text-[#B45309] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#451A03]/40',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map(({ href, label, value, sub, Icon, accent }) => (
        <Link
          key={label}
          href={href}
          className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-4 transition-colors flex items-start justify-between gap-3"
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
  );
}
