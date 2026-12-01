import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function StudentTableRow({ item, onEdit, onDelete }) {
  const isHealthAlert = item.health_status && item.health_status !== 'سليم';

  return (
    <tr className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272C] transition-colors">
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold text-xs shrink-0">
            {item.initial}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] text-[13px]">{item.name}</span>
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              {item.national_id ? `هوية: ${item.national_id}` : 'بدون هوية'}
              {item.nationality ? ` • ${item.nationality}` : ''}
            </span>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
          {item.grade ? `${item.grade} — ` : ''}{item.classroom}
        </div>
        <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF] font-mono">
          {item.academic_year}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <div className="font-medium text-[#1A202C] dark:text-[#ECEFF4]">
          {item.guardian_name || 'ولي الأمر'}
          {item.guardian_relation ? ` (${item.guardian_relation})` : ''}
        </div>
        <div className="font-mono text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
          <span dir="ltr" className="inline-block">{item.parent_phone}</span>
          {item.emergency_phone && (
            <span className="mr-2 text-[10.5px]">• طوارئ: <span dir="ltr">{item.emergency_phone}</span></span>
          )}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
              isHealthAlert
                ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]'
                : 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
            }`}
          >
            {item.health_status || 'سليم'}
          </span>
          {item.transport_type && (
            <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD] text-[10.5px] font-semibold">
              {item.transport_type}
            </span>
          )}
        </div>
        {item.chronic_diseases && (
          <div className="text-[10.5px] text-[#B91C1C] dark:text-[#FCA5A5] mt-0.5 truncate max-w-[200px]">
            {item.chronic_diseases}
          </div>
        )}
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
