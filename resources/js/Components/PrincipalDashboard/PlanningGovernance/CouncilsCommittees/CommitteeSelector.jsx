import { useState, useMemo } from 'react';

export default function CommitteeSelector({ templates, onSelect }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('الكل');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(templates.map((t) => t.category)));
    return ['الكل', ...unique];
  }, [templates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchesCat = activeCategory === 'الكل' || t.category === activeCategory;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [templates, search, activeCategory]);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            <span>التخطيط والحوكمة</span>
            <span className="material-symbols-outlined text-[14px]">chevron_left</span>
            <span className="text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">المجالس واللجان</span>
          </div>
          <h1 className="text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            سجل لجان وفرق عمل المدرسة
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            اختر مسودة اللجنة أو الفريق لإدخال أسماء الأعضاء ومعاينة قرار التشكيل والمهام وطباعتها أو تحميلها بصيغة PDF أو Word
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold shrink-0">
          <span className="material-symbols-outlined text-[16px]">diversity_3</span>
          <span>{templates.length} مسودات رسمية</span>
        </div>
      </div>

      {/* Category Filter Pills + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#8A94A6] text-[18px] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن لجنة أو فريق عمل..."
            className="w-full bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg pr-9 pl-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
          />
        </div>
      </div>

      {/* Templates Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-12 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
          لا توجد مسودة مطابقة لبحثك
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => {
            const pagesCount = tpl.duties.length > 0 ? 3 : 2;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelect(tpl)}
                className="group text-right bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[21px]">{tpl.icon || 'diversity_3'}</span>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#5A6577] dark:text-[#9AA3AF]">
                    {pagesCount} صفحات A4
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-[#1B5E4B] dark:text-[#7AC7AE]">
                    {tpl.category} • {tpl.defaultMembers.length} أعضاء
                  </span>
                  <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] group-hover:text-[#1B5E4B] dark:group-hover:text-[#7AC7AE] transition-colors">
                    {tpl.title}
                  </h2>
                </div>

                <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                  <span>فتح وتعبئة المسودة</span>
                  <span className="material-symbols-outlined text-[17px]">arrow_back</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
