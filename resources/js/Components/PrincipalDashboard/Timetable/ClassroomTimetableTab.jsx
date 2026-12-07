import { useMemo } from 'react';
import { PlusIcon, PrinterIcon } from '@heroicons/react/24/outline';
import { PERIOD_LABELS, WEEK_DAYS } from './timetableConstants';

export default function ClassroomTimetableTab({
  classrooms,
  selectedClassroomId,
  onSelectClassroom,
  entries,
  schoolName,
  onClickSlot,
  readOnly = false,
}) {
  const activeClassroom = useMemo(
    () => classrooms.find((c) => c.id === selectedClassroomId) || classrooms[0] || null,
    [classrooms, selectedClassroomId]
  );

  const periods = useMemo(() => {
    const count = activeClassroom?.periods_per_day || 7;
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [activeClassroom]);

  const entryMap = useMemo(() => {
    const map = {};
    if (!activeClassroom) return map;
    entries
      .filter((e) => e.classroom_id === activeClassroom.id)
      .forEach((e) => {
        map[`${e.day_of_week}:${e.period_number}`] = e;
      });
    return map;
  }, [entries, activeClassroom]);

  if (!activeClassroom) {
    return (
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-10 text-center text-xs text-[#5A6577]">
        لا توجد فصول مضافة بعد. اضغط على «استيراد الفصول من الطلاب» أو «إضافة فصل» بالأعلى للبدء.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">اختر الفصل:</span>
          <select
            value={activeClassroom.id}
            onChange={(e) => onSelectClassroom(Number(e.target.value))}
            className="py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-bold"
          >
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.grade ? `(${c.grade})` : ''}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1F3A5F] text-white text-xs font-semibold cursor-pointer"
        >
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة جدول الفصل</span>
        </button>
      </div>

      {/* Printable Grid */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-[#1F3A5F] text-white flex items-center justify-between">
          <div>
            <div className="text-sm font-extrabold">جدول الحصص الأسبوعي — {activeClassroom.name}</div>
            <div className="text-[11px] text-white/80">{schoolName}</div>
          </div>
          <span className="no-print text-[11px] text-white/85">
            {readOnly ? 'عرض فقط — لا يمكن تعديل الجدول من لوحة الوكيل' : 'اضغط على أي خلية لتعيين أو تعديل الحصة'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] dark:bg-[#14171A] text-[#1F3A5F] dark:text-[#93C5FD] font-bold">
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] w-24">اليوم / الحصة</th>
                {periods.map((p) => (
                  <th key={p} className="py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036]">
                    <div>الحصة {PERIOD_LABELS[p] || p}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WEEK_DAYS.map((day) => (
                <tr key={day.key}>
                  <td className="py-3 px-2 border border-[#CBD5E1] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] font-extrabold text-[#1F3A5F] dark:text-[#93C5FD]">
                    {day.label}
                  </td>
                  {periods.map((p) => {
                    const entry = entryMap[`${day.key}:${p}`] || null;
                    return (
                      <td
                        key={p}
                        onClick={
                          readOnly
                            ? undefined
                            : () => onClickSlot({ classroom: activeClassroom, day: day.key, period: p, entry })
                        }
                        className={`p-2 border border-[#CBD5E1] dark:border-[#2B3036] align-middle transition-colors min-w-[115px] h-[68px] ${
                          readOnly
                            ? ''
                            : 'cursor-pointer hover:bg-[#EEF5F2]/70 dark:hover:bg-[#1F332C]/50'
                        }`}
                      >
                        {entry ? (
                          <div className="space-y-0.5">
                            <div className="font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                              {entry.subject}
                            </div>
                            {entry.teacher_name && (
                              <div className="text-[10.5px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                                {entry.teacher_name}
                              </div>
                            )}
                            {entry.room && (
                              <div className="text-[10px] text-[#64748B]">{entry.room}</div>
                            )}
                          </div>
                        ) : (
                          <div className="no-print text-[#CBD5E1] dark:text-[#334155] flex items-center justify-center">
                            {readOnly ? <span className="text-[13px]">—</span> : <PlusIcon className="w-4 h-4" />}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
