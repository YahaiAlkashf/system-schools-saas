import { useState } from 'react';
import axios from 'axios';

export default function TableRow({ school, onStatusChanged }) {
  const [isToggling, setIsToggling] = useState(false);
  const isActive = school.is_active;

  const statusClasses = isActive
    ? 'bg-emerald-500/10 border-emerald-500/30 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
    : 'bg-amber-500/10 border-amber-500/30 dark:border-amber-500/20 text-amber-600 dark:text-amber-400';

  const dotClass = isActive ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400';

  const handleToggle = async () => {
    try {
      setIsToggling(true);
      await axios.patch(`/super-admin/schools/${school.id}/toggle-status`);
      if (onStatusChanged) {
        onStatusChanged();
      }
    } catch (err) {
      console.error('Error toggling school status:', err);
      alert('فشل في تغيير حالة المدرسة');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
      <td className="py-4 px-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-sm">
            {school.initial || 'م'}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{school.name}</span>
            <span className="text-[11px] text-slate-500 font-mono mt-0.5">{school.code || `SCH-${school.id}`}</span>
          </div>
        </div>
      </td>
      <td className="py-4 px-5 text-center">
        <span className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
          {school.teachers_count || 0} معلم
        </span>
      </td>
      <td className="py-4 px-5 text-center">
        <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
          {Number(school.accounts || 0).toLocaleString('ar-SA')}
        </span>
        <span className="block text-[11px] text-slate-500">حساب نشط</span>
      </td>
      <td className="py-4 px-5 text-center">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isToggling}
          title="اضغط للتبديل بين التفعيل والتعطيل"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-medium text-[11px] hover:opacity-80 transition-opacity cursor-pointer ${statusClasses}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
          <span>{isToggling ? 'جارٍ التحديث...' : (isActive ? 'نشط بالكامل' : 'معطلة')}</span>
        </button>
      </td>
      <td className="py-4 px-5">
        <span className="text-slate-700 dark:text-slate-300 font-mono text-xs">{school.joinDate || '—'}</span>
        <span className="block text-[11px] text-slate-500 mt-0.5">{school.joinAgo}</span>
      </td>
      <td className="py-4 px-5 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isToggling}
            title={isActive ? 'تعطيل المدرسة' : 'تفعيل المدرسة'}
            className={`w-8 h-8 rounded-lg border text-xs flex items-center justify-center transition-colors cursor-pointer ${
              isActive
                ? 'border-amber-200 dark:border-amber-900/40 text-amber-600 hover:bg-amber-500 hover:text-white'
                : 'border-emerald-200 dark:border-emerald-900/40 text-emerald-600 hover:bg-emerald-500 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">
              {isActive ? 'block' : 'check'}
            </span>
          </button>
        </div>
      </td>
    </tr>
  );
}
