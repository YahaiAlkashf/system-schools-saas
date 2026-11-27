export default function CounselorsHeader({ onOpenAdd }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
          <span>منسوبي المدرسة</span>
          <span className="material-symbols-outlined text-[14px]">chevron_left</span>
          <span className="text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">المرشدون الطلابيون</span>
        </div>
        <h1 className="text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4]">إدارة المرشدين الطلابيين</h1>
      </div>

      <div className="flex items-center gap-2.5">
        <a
          href="/principal/staff/counselors/export"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] text-xs font-semibold transition-colors"
        >
          <span className="material-symbols-outlined text-[17px] text-[#1B5E4B] dark:text-[#7AC7AE]">download</span>
          <span>تصدير Excel</span>
        </a>
        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
          <span>إضافة مرشد طلابي</span>
        </button>
      </div>
    </div>
  );
}
