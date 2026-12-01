import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ChevronLeftIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';

export default function StudentsHeader({ onOpenAdd, onOpenImport }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
          <span>منسوبي المدرسة</span>
          <ChevronLeftIcon className="w-3.5 h-3.5" />
          <span className="text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">الطلاب</span>
        </div>
        <h1 className="text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4]">سجل الطلاب</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1F3A5F] hover:bg-[#162B47] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowUpTrayIcon className="w-4 h-4" />
          <span>استيراد من منصة نور</span>
        </button>

        <a
          href="/principal/staff/students/export"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] text-xs font-semibold transition-colors"
        >
          <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <span>تصدير Excel</span>
        </a>

        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إضافة طالب</span>
        </button>
      </div>
    </div>
  );
}
