import { useState } from 'react';
import axios from 'axios';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function TableRow({ school, onStatusChanged }) {
  const [isToggling, setIsToggling] = useState(false);
  const [toggleError, setToggleError] = useState('');
  const isActive = school.is_active;

  const statusClasses = isActive
    ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE]'
    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300';

  const dotClass = isActive ? 'bg-[#1B5E4B] dark:bg-[#7AC7AE]' : 'bg-amber-500';

  const handleToggle = async () => {
    const actionLabel = isActive ? 'تعطيل' : 'تفعيل';
    const confirmed = await confirmDialog({
      title: `تأكيد ${actionLabel} المدرسة`,
      message: `هل أنت متأكد من ${actionLabel} مدرسة "${school.name}"؟`,
      confirmText: `نعم، ${actionLabel}`,
      variant: isActive ? 'danger' : 'primary',
    });
    if (!confirmed) return;

    try {
      setToggleError('');
      setIsToggling(true);
      await axios.patch(`/super-admin/schools/${school.id}/toggle-status`);
      if (onStatusChanged) {
        onStatusChanged();
      }
    } catch (err) {
      console.error('Error toggling school status:', err);
      setToggleError(err.response?.data?.message || 'فشل في تغيير حالة المدرسة');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <tr className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C] transition-colors">
      <td className="py-3.5 px-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold flex items-center justify-center text-sm shrink-0">
            {school.initial || 'م'}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] text-sm">{school.name}</span>
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] font-mono mt-0.5">{school.code || `SCH-${school.id}`}</span>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-5 text-center">
        <span className="font-semibold text-[#4A5568] dark:text-[#CBD5E1] text-xs">
          {school.teachers_count || 0} معلم
        </span>
      </td>
      <td className="py-3.5 px-5 text-center">
        <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4] text-sm font-mono">
          {Number(school.accounts || 0).toLocaleString('en-US')}
        </span>
        <span className="block text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">حساب نشط</span>
      </td>
      <td className="py-3.5 px-5 text-center">
        <button
          type="button"
          onClick={handleToggle}
          disabled={isToggling}
          title="اضغط للتبديل بين التفعيل والتعطيل"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-semibold text-[11px] hover:opacity-80 transition-opacity cursor-pointer ${statusClasses}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
          <span>{isToggling ? 'جارٍ التحديث...' : (isActive ? 'نشط بالكامل' : 'معطلة')}</span>
        </button>
      </td>
      <td className="py-3.5 px-5">
        <span className="text-[#4A5568] dark:text-[#CBD5E1] font-mono text-xs">{school.joinDate || '—'}</span>
        <span className="block text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">{school.joinAgo}</span>
      </td>
      <td className="py-3.5 px-5 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isToggling}
            title={isActive ? 'تعطيل المدرسة' : 'تفعيل المدرسة'}
            className={`w-8 h-8 rounded-md border text-xs flex items-center justify-center transition-colors cursor-pointer ${
              isActive
                ? 'border-amber-200 dark:border-amber-800 text-amber-600 hover:bg-amber-600 hover:text-white'
                : 'border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#1B5E4B] hover:text-white'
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
