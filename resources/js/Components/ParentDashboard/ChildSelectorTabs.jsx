export default function ChildSelectorTabs({ childrenList = [], selectedId, onSelect }) {
  if (childrenList.length === 0) {
    return (
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-5 text-xs text-amber-800 dark:text-amber-200">
        لا يوجد أبناء مرتبطون بحسابك حالياً. يرجى التواصل مع إدارة المدرسة لربط رقم جوالك بسجل الأبناء.
      </div>
    );
  }

  const activeChild = childrenList.find((c) => c.id === selectedId) || childrenList[0];

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {childrenList.map((child) => (
          <button
            key={child.id}
            type="button"
            onClick={() => onSelect(child.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeChild?.id === child.id
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]'
            }`}
          >
            {child.name} {child.classroom ? `(${child.classroom})` : ''}
          </button>
        ))}
      </div>

      {activeChild && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-[11px] text-[#5A6577]">الصف / الفصل</div>
            <div className="text-sm font-bold mt-1">{activeChild.grade || '—'} {activeChild.classroom ? `• ${activeChild.classroom}` : ''}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C]/50 border border-[#D1E7DD] dark:border-[#2B4A3E]">
            <div className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE]">درجة السلوك</div>
            <div className="text-xl font-extrabold font-mono text-[#1B5E4B] dark:text-[#7AC7AE] mt-0.5">{activeChild.behavior_score}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
            <div className="text-[11px] text-amber-800 dark:text-amber-300">أيام التأخر</div>
            <div className="text-xl font-extrabold font-mono text-amber-800 dark:text-amber-300 mt-0.5">{activeChild.late_count}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
            <div className="text-[11px] text-rose-800 dark:text-rose-300">أيام الغياب</div>
            <div className="text-xl font-extrabold font-mono text-rose-800 dark:text-rose-300 mt-0.5">{activeChild.absent_count}</div>
          </div>
        </div>
      )}
    </div>
  );
}
