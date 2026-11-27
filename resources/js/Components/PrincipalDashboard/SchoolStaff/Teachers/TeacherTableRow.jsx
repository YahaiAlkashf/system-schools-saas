export default function TeacherTableRow({ item, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272C] transition-colors">
      <td className="py-3.5 px-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold text-xs shrink-0">
            {item.initial}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] text-[13px]">{item.name}</span>
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{item.rank || 'معلم'}</span>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-5">
        <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F3F5F7] dark:bg-[#252A30] border border-[#E2E6EC] dark:border-[#2B3036] text-[#374151] dark:text-[#D1D5DB] font-medium">
          {item.subject}
        </span>
      </td>
      <td className="py-3.5 px-5 font-mono text-[#5A6577] dark:text-[#9AA3AF]">
        <span dir="ltr" className="inline-block">{item.email}</span>
      </td>
      <td className="py-3.5 px-5 font-mono text-[#5A6577] dark:text-[#9AA3AF]">
        <span dir="ltr" className="inline-block">{item.phone}</span>
      </td>
      <td className="py-3.5 px-5">
        <div className="flex items-center gap-1.5 text-[#8A94A6]">
          <span className="tracking-widest font-mono">••••••</span>
          <button
            type="button"
            onClick={() => onEdit(item)}
            title="تغيير كلمة المرور"
            className="p-1 rounded hover:bg-[#ECEFF3] dark:hover:bg-[#2B3036] hover:text-[#1A202C] dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">key</span>
          </button>
        </div>
      </td>
      <td className="py-3.5 px-5 text-center">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            title="تعديل"
            className="p-1.5 rounded-md text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3036] hover:text-[#1A202C] dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            title="حذف"
            className="p-1.5 rounded-md text-[#5A6577] dark:text-[#9AA3AF] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">delete</span>
          </button>
        </div>
      </td>
    </tr>
  );
}
