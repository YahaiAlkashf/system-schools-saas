import { useState } from 'react';
import { Link } from '@inertiajs/react';

const AVATAR_COLORS = [
  'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#C6DED4] dark:border-[#2C4B40] text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE]',
  'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 dark:text-indigo-400',
  'bg-sky-500/10 border-sky-500/20 text-sky-500 dark:text-sky-400',
  'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:text-emerald-400',
  'bg-amber-500/10 border-amber-500/20 text-amber-500 dark:text-amber-400',
  'bg-purple-500/10 border-purple-500/20 text-purple-500 dark:text-purple-400',
];

export default function SchoolTableRow({
  school,
  onViewDetails,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  const [isToggling, setIsToggling] = useState(false);
  const colorIndex = (school.id || 1) % AVATAR_COLORS.length;
  const avatarClass = AVATAR_COLORS[colorIndex];

  const handleToggle = async () => {
    try {
      setIsToggling(true);
      if (onToggleStatus) {
        await onToggleStatus(school);
      }
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-[#151f32]/50 transition-colors">
      <td className="py-4 px-6">
        <div className="flex items-center gap-3.5">
          <div className={`w-10 h-10 rounded-lg border flex items-center justify-center font-bold text-sm shrink-0 ${avatarClass}`}>
            {school.initial || 'م'}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-slate-100 text-[15px]">
                {school.name}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60">
                {school.code}
              </span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {school.stage} • {school.city}
            </span>
          </div>
        </div>
      </td>

      <td className="py-4 px-6">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isToggling}
          title="انقر لتغيير الحالة"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-opacity ${
            school.is_active
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${school.is_active ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'}`} />
          <span>{isToggling ? '...' : (school.is_active ? 'نشطة' : 'معلقة')}</span>
        </button>
      </td>

      <td className="py-4 px-6">
        {school.subscription_ends_at ? (
          <div className="text-xs">
            <div className="font-mono font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              {school.subscription_ends_at}
            </div>
            <div
              className={`text-[10.5px] font-semibold ${
                school.days_remaining < 0
                  ? 'text-[#B91C1C]'
                  : school.days_remaining <= 30
                  ? 'text-amber-600'
                  : 'text-[#1B5E4B] dark:text-[#7AC7AE]'
              }`}
            >
              {school.days_remaining < 0
                ? `منتهي منذ ${Math.abs(school.days_remaining)} يوم`
                : `متبقي ${school.days_remaining} يوم`}
            </div>
          </div>
        ) : (
          <span className="text-xs text-slate-400">غير محدد</span>
        )}
      </td>

      <td className="py-4 px-6">
        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
          <span className="material-symbols-outlined text-[17px] text-slate-400 dark:text-slate-500">group</span>
          <span>{Number(school.accounts || 0).toLocaleString('en-US')} مستخدم</span>
        </div>
      </td>

      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400">
        {school.joinDate}
      </td>

      <td className="py-4 px-6 text-left">
        <div className="inline-flex items-center gap-2">
          <Link
            href={`/super-admin/schools/${school.id}`}
            className="px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] hover:bg-[#1B5E4B] dark:bg-[#2D8A6E]/20 text-[#1B5E4B] dark:text-[#7AC7AE] border border-[#C6DED4] dark:border-[#2C4B40] text-xs font-semibold transition-colors cursor-pointer"
          >
            تفاصيل
          </Link>
          <button
            type="button"
            onClick={() => onEdit(school)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title="تعديل"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(school)}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
            title="حذف"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </td>
    </tr>
  );
}
