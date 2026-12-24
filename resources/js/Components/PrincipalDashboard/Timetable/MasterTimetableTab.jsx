import { useState, useMemo } from 'react';
import { PrinterIcon, PlusIcon } from '@heroicons/react/24/outline';
import { PERIOD_LABELS, WEEK_DAYS } from './timetableConstants';
import TimetableStampFooter from './TimetableStampFooter';

export default function MasterTimetableTab({ classrooms, entries, schoolName, onClickSlot }) {
  const [selectedDay, setSelectedDay] = useState(0);

  const maxPeriods = useMemo(() => {
    if (!classrooms.length) return 7;
    return Math.max(7, ...classrooms.map((c) => c.periods_per_day || 7));
  }, [classrooms]);

  const periods = useMemo(
    () => Array.from({ length: maxPeriods }, (_, i) => i + 1),
    [maxPeriods]
  );

  const entryMap = useMemo(() => {
    const map = {};
    entries.forEach((e) => {
      map[`${e.classroom_id}:${e.day_of_week}:${e.period_number}`] = e;
    });
    return map;
  }, [entries]);

  const daysToRender = useMemo(() => {
    if (selectedDay === 'all') return WEEK_DAYS;
    return WEEK_DAYS.filter((d) => d.key === Number(selectedDay));
  }, [selectedDay]);

  if (!classrooms.length) {
    return (
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-10 text-center text-xs text-[#5A6577]">
        لا توجد فصول مضافة بعد. اضغط على «استيراد الفصول من الطلاب» أو «إضافة فصل» بالأعلى للبدء.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">اليوم:</span>
          <div className="flex flex-wrap items-center gap-1">
            {WEEK_DAYS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  selectedDay === d.key
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#EEF5F2]'
                }`}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedDay('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                selectedDay === 'all'
                  ? 'bg-[#1F3A5F] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#EEF2F7]'
              }`}
            >
              كل الأسبوع
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1F3A5F] text-white text-xs font-semibold cursor-pointer"
        >
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة الجدول العام</span>
        </button>
      </div>

      {daysToRender.map((day) => (
        <div
          key={day.key}
          className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden break-inside-avoid"
        >
          <div className="px-4 py-2.5 bg-[#1F3A5F] text-white flex items-center justify-between">
            <div>
              <div className="text-sm font-extrabold">الجدول المدرسي العام — يوم {day.label}</div>
              <div className="text-[11px] text-white/80">{schoolName}</div>
            </div>
            <span className="no-print text-[11px] text-white/80">اضغط على أي خلية للتعديل</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#EEF2F7] dark:bg-[#14171A] text-[#1F3A5F] dark:text-[#93C5FD] font-bold">
                  <th className="py-2 px-3 border border-[#CBD5E1] dark:border-[#2B3036] min-w-[110px]">
                    الفصل
                  </th>
                  {periods.map((p) => (
                    <th key={p} className="py-2 px-2 border border-[#CBD5E1] dark:border-[#2B3036]">
                      الحصة {PERIOD_LABELS[p] || p}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classrooms.map((classroom) => (
                  <tr key={classroom.id}>
                    <td className="py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] font-extrabold text-[#1F3A5F] dark:text-[#93C5FD]">
                      <div>{classroom.name}</div>
                      {classroom.grade && (
                        <div className="text-[10px] font-normal text-[#64748B]">{classroom.grade}</div>
                      )}
                    </td>
                    {periods.map((p) => {
                      const isDisabledPeriod = p > (classroom.periods_per_day || 7);
                      const entry = entryMap[`${classroom.id}:${day.key}:${p}`] || null;
                      if (isDisabledPeriod) {
                        return (
                          <td
                            key={p}
                            className="p-2 border border-[#CBD5E1] dark:border-[#2B3036] bg-[#F1F5F9] dark:bg-[#14171A]/60 text-[#94A3B8]"
                          >
                            —
                          </td>
                        );
                      }
                      return (
                        <td
                          key={p}
                          onClick={() => onClickSlot({ classroom, day: day.key, period: p, entry })}
                          className="p-1.5 border border-[#CBD5E1] dark:border-[#2B3036] align-middle cursor-pointer hover:bg-[#EEF5F2]/70 dark:hover:bg-[#1F332C]/50 transition-colors min-w-[105px] h-[56px]"
                        >
                          {entry ? (
                            <div className="space-y-0.5">
                              <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4] text-[11px]">
                                {entry.subject}
                              </div>
                              {entry.teacher_name && (
                                <div className="text-[10px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] truncate">
                                  {entry.teacher_name}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="no-print text-[#CBD5E1] dark:text-[#334155] flex items-center justify-center">
                              <PlusIcon className="w-3.5 h-3.5" />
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
          <TimetableStampFooter />
        </div>
      ))}
    </div>
  );
}
