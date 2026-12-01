import { useState, useMemo } from 'react';
import { MagnifyingGlassIcon, PrinterIcon } from '@heroicons/react/24/outline';
import QrImage from './QrImage';

export default function IhsanCardsTab({ students, classrooms, schoolName }) {
  const [classroomFilter, setClassroomFilter] = useState('');
  const [search, setSearch] = useState('');

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (classroomFilter && s.classroom !== classroomFilter) return false;
      if (q) {
        return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
      }
      return true;
    });
  }, [students, classroomFilter, search]);

  return (
    <div className="space-y-4">
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الطالب أو كود البطاقة (IHS-0001)..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <select
          value={classroomFilter}
          onChange={(e) => setClassroomFilter(e.target.value)}
          className="py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
        >
          <option value="">كل الفصول ({students.length} طالب)</option>
          {classrooms.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
        >
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة البطاقات ({filteredCards.length})</span>
        </button>
      </div>

      {filteredCards.length === 0 ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-10 text-center text-xs text-[#5A6577]">
          لا يوجد طلاب مطابقون للبحث. تأكد من إضافة الطلاب في قسم «منسوبي المدرسة ← الطلاب».
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((st) => (
            <div
              key={st.id}
              className="bg-white text-[#111827] border-2 border-[#1B5E4B] rounded-lg p-4 flex items-center justify-between gap-3 break-inside-avoid"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-[10px] font-bold text-[#1B5E4B]">بطاقة إحسان المدرسية</div>
                <div className="text-sm font-extrabold truncate">{st.name}</div>
                <div className="text-[11px] text-[#475569]">الفصل: {st.classroom}</div>
                <div className="text-[10.5px] font-mono font-bold text-[#1F3A5F] bg-[#EEF2F7] inline-block px-2 py-0.5 rounded mt-1">
                  {st.code}
                </div>
                <div className="text-[9.5px] text-[#64748B] truncate pt-0.5">{schoolName}</div>
              </div>
              <QrImage value={st.code} size={86} alt={st.code} className="shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
