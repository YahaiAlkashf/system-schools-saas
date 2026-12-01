const AVATAR_COLORS = [
  'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#C6DED4] dark:border-[#2C4B40] text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE]',
  'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 dark:text-indigo-400',
  'bg-sky-500/10 border-sky-500/20 text-sky-500 dark:text-sky-400',
  'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:text-emerald-400',
  'bg-amber-500/10 border-amber-500/20 text-amber-500 dark:text-amber-400',
  'bg-purple-500/10 border-purple-500/20 text-purple-500 dark:text-purple-400',
];

export default function AccountTableRow({ user, showSubjectColumn, onEdit, onDelete }) {
  const colorIndex = (user.id || 1) % AVATAR_COLORS.length;
  const avatarClass = AVATAR_COLORS[colorIndex];

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-[#151f32]/50 transition-colors">
      <td className="py-4 px-6">
        <div className="flex items-center gap-3.5">
          <div className={`w-10 h-10 rounded-lg border flex items-center justify-center font-bold text-sm shrink-0 ${avatarClass}`}>
            {user.initial || 'م'}
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 dark:text-slate-100 text-[15px]">
              {user.name}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {user.role_label}
            </span>
          </div>
        </div>
      </td>

      {showSubjectColumn && (
        <td className="py-4 px-6 text-slate-700 dark:text-slate-200">
          {user.subject || '—'}
        </td>
      )}

      <td className="py-4 px-6 font-mono text-slate-500 dark:text-slate-400 text-xs">
        <span dir="ltr" className="inline-block">{user.email}</span>
      </td>

      <td className="py-4 px-6 font-mono text-slate-600 dark:text-slate-300 text-xs">
        <span dir="ltr" className="inline-block">{user.phone || '—'}</span>
      </td>

      <td className="py-4 px-6">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          <span>نشط</span>
        </span>
      </td>

      <td className="py-4 px-6 text-left">
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(user)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title="تعديل"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(user)}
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
