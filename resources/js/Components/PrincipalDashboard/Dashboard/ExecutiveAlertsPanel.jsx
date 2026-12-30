import { Link } from '@inertiajs/react';

export default function ExecutiveAlertsPanel({ alerts = {} }) {
  const cards = [
    {
      label: 'طلبات بانتظار الاعتماد',
      value: alerts.pending_approvals_count ?? 0,
      href: '/principal/approvals',
      tone: (alerts.pending_approvals_count ?? 0) > 0 ? 'amber' : 'emerald',
    },
    {
      label: 'مؤشرات متأخرة عن SLA',
      value: alerts.overdue_sla_count ?? 0,
      href: '/principal/excellence',
      tone: (alerts.overdue_sla_count ?? 0) > 0 ? 'rose' : 'emerald',
    },
    {
      label: 'حصص الانتظار اليوم',
      value: alerts.today_waitings_count ?? 0,
      href: '/principal/timetable',
      tone: 'slate',
    },
    {
      label: 'زوار البوابة اليوم',
      value: alerts.today_visitors_count ?? 0,
      href: '/principal/compliance-center',
      tone: 'slate',
    },
  ];

  const toneCls = {
    emerald: 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300',
    amber: 'border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300',
    rose: 'border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300',
    slate: 'border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4]',
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className={`rounded-xl border p-4 transition hover:shadow-xs ${toneCls[c.tone]}`}
        >
          <div className="text-[11px] font-semibold opacity-80">{c.label}</div>
          <div className="text-2xl font-extrabold font-mono mt-1">{c.value}</div>
        </Link>
      ))}
    </div>
  );
}
