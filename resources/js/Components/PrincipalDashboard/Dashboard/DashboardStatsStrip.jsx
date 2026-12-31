import { Link } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArrowUpLeftIcon,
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
      value: stats.students_count ?? 0,
      sub: `${stats.classrooms_count ?? 0} فصول دراسية`,
      Icon: UsersIcon,
      iconBg: 'bg-[#E9F4EF] text-[#1B5E4B] dark:bg-[#1B3A30] dark:text-[#7AC7AE]',
      barColor: 'bg-[#1B5E4B]',
    },
    {
      href: '/principal/staff/teachers',
      label: 'الهيئة التعليمية',
      value: stats.teachers_count ?? 0,
      sub: `${stats.timetable_entries_count ?? 0} حصة في الجدول`,
      Icon: AcademicCapIcon,
      iconBg: 'bg-[#EBF1F8] text-[#1E4068] dark:bg-[#1E2F45] dark:text-[#93C5FD]',
      barColor: 'bg-[#1E4068]',
    },
    {
      href: '/principal/staff/vice-principals',
      label: 'الفريق الإداري والإشرافي',
      value: stats.admin_team_total ?? 0,
      sub: `${stats.vice_principals_count ?? 0} وكلاء • ${stats.counselors_count ?? 0} مرشدين • ${stats.admin_staff_count ?? 0} إداريين`,
      Icon: BriefcaseIcon,
      iconBg: 'bg-[#F3EEFB] text-[#6D28D9] dark:bg-[#2E1E4A] dark:text-[#C4B5FD]',
      barColor: 'bg-[#6D28D9]',
    },
    {
      href: '/principal/timetable',
      label: 'السجلات والوثائق',
      value: stats.records_total ?? 0,
      sub:
        (stats.today_waitings_count ?? 0) > 0
          ? `${stats.today_waitings_count} حصص انتظار مسندة اليوم`
          : 'لا توجد حصص انتظار اليوم',
      Icon: ClipboardDocumentCheckIcon,
      iconBg: 'bg-[#FDF4E3] text-[#B4690E] dark:bg-[#3F2A0D] dark:text-[#FCD34D]',
      barColor: 'bg-[#C48324]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ href, label, value, sub, Icon, iconBg, barColor }) => (
        <Link
          key={label}
          href={href}
          className="group relative overflow-hidden bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] hover:border-[#1B5E4B]/60 dark:hover:border-[#349E7E] rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
            <ArrowUpLeftIcon className="w-4 h-4 text-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium text-[#5A6577] dark:text-[#9AA3AF]">{label}</div>
            <div className="mt-1 text-3xl font-extrabold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
              {Number(value).toLocaleString('en-US')}
            </div>
            <div className="mt-2 text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] truncate" title={sub}>
              {sub}
            </div>
          </div>

          <div className={`absolute bottom-0 inset-x-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity ${barColor}`} />
        </Link>
      ))}
    </div>
  );
}
