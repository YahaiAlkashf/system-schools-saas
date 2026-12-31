import { Link } from '@inertiajs/react';
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  IdentificationIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline';

export default function ExecutiveAlertsPanel({ alerts = {} }) {
  const pending = alerts.pending_approvals_count ?? 0;
  const overdue = alerts.overdue_sla_count ?? 0;
  const waitings = alerts.today_waitings_count ?? 0;
  const visitors = alerts.today_visitors_count ?? 0;

  const items = [
    {
      label: 'طلبات بانتظار الاعتماد',
      value: pending,
      href: '/principal/approvals',
      Icon: pending > 0 ? ExclamationTriangleIcon : CheckCircleIcon,
      dot: pending > 0 ? 'bg-amber-500' : 'bg-emerald-500',
      badge: pending > 0
        ? 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    },
    {
      label: 'مؤشرات متأخرة (SLA)',
      value: overdue,
      href: '/principal/excellence',
      Icon: overdue > 0 ? ShieldExclamationIcon : CheckCircleIcon,
      dot: overdue > 0 ? 'bg-rose-500' : 'bg-emerald-500',
      badge: overdue > 0
        ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    },
    {
      label: 'حصص الانتظار اليوم',
      value: waitings,
      href: '/principal/timetable',
      Icon: ClockIcon,
      dot: 'bg-sky-500',
      badge: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800/50 dark:text-slate-200 dark:border-slate-700',
    },
    {
      label: 'زوار البوابة اليوم',
      value: visitors,
      href: '/principal/compliance-center',
      Icon: IdentificationIcon,
      dot: 'bg-teal-500',
      badge: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800/50 dark:text-slate-200 dark:border-slate-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map(({ label, value, href, Icon, dot, badge }) => (
        <Link
          key={label}
          href={href}
          className="group bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#349E7E] rounded-2xl px-4 py-3.5 transition-all hover:shadow-sm flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#5A6577] dark:text-[#9AA3AF]">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
              <span className="truncate">{label}</span>
            </div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
              {value}
            </div>
          </div>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${badge}`}>
            <Icon className="w-5 h-5" />
          </div>
        </Link>
      ))}
    </div>
  );
}
