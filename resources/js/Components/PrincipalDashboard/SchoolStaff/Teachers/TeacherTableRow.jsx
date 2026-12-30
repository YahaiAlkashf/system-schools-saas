import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function TeacherTableRow({ item, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272C] transition-colors">
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold text-xs shrink-0">
            {item.initial}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5"><span className="rounded bg-[#EEF5F2] dark:bg-[#1F332C] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">{item.staff_type_code || 'T'}</span><span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] text-[13px]">{item.name}</span></div>
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              {item.job_title || 'معلم ممارس'}
              {item.rank_level ? ` • ${item.rank_level}` : ''}
            </span>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4 font-mono text-[11px] text-[#4A5568] dark:text-[#CBD5E1]">
        <div>{item.national_id || '—'}</div>
        {item.unified_staff_number && (
          <div className="text-[10px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]" dir="ltr">{item.unified_staff_number}</div>
        )}
        {item.job_number && (
          <div className="text-[10.5px] text-[#7A869A]">وظيفي: {item.job_number}</div>
        )}
      </td>
      <td className="py-3.5 px-4">
        <span className="inline-block px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">
          {item.subject}
        </span>
        {item.weekly_quota !== '' && item.weekly_quota !== null && item.weekly_quota !== undefined && (
          <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            النصاب: {item.weekly_quota} حصة
          </div>
        )}
      </td>
      <td className="py-3.5 px-4">
        <div className="font-medium text-[#1A202C] dark:text-[#ECEFF4]">
          {item.qualification || 'بكالوريوس'}
        </div>
        <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">
          الرخصة: {item.professional_license || '—'}
        </div>
      </td>
      <td className="py-3.5 px-4 font-mono text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
        <div dir="ltr" className="text-right">{item.email}</div>
        <div dir="ltr" className="text-right text-[10.5px]">{item.phone}</div>
      </td>
      <td className="py-3.5 px-4 text-center">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            title="تعديل"
            className="p-1.5 rounded-md text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3036] hover:text-[#1A202C] dark:hover:text-white transition-colors cursor-pointer"
          >
            <PencilSquareIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            title="حذف"
            className="p-1.5 rounded-md text-[#5A6577] dark:text-[#9AA3AF] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
