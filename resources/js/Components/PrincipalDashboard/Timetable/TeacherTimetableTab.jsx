import { useState, useMemo } from 'react';
import { PrinterIcon } from '@heroicons/react/24/outline';
import { PERIOD_LABELS, WEEK_DAYS } from './timetableConstants';
import TimetableStampFooter from './TimetableStampFooter';

export default function TeacherTimetableTab({ teachers, entries, schoolName }) {
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || '');

  const activeTeacher = useMemo(
    () => teachers.find((t) => t.id === Number(selectedTeacherId)) || teachers[0] || null,
    [teachers, selectedTeacherId]
  );

  const teacherEntryMap = useMemo(() => {
    const map = {};
    if (!activeTeacher) return map;
    entries
      .filter((e) => e.teacher_user_id === activeTeacher.id)
      .forEach((e) => {
        map[`${e.day_of_week}:${e.period_number}`] = e;
      });
    return map;
  }, [entries, activeTeacher]);

  const periods = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="space-y-5">
      {/* Individual Teacher Timetable */}
      {activeTeacher && (
        <div className="space-y-3">
          <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">اختر المعلم:</span>
              <select
                value={activeTeacher.id}
                onChange={(e) => setSelectedTeacherId(Number(e.target.value))}
                className="py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-bold"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.assigned_count}/{t.weekly_quota} حصة)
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
              <span>طباعة جدول المعلم</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-[#1B5E4B] text-white flex items-center justify-between">
              <div>
                <div className="text-sm font-extrabold">الجدول الأسبوعي للمعلم: {activeTeacher.name}</div>
                <div className="text-[11px] text-white/85">
                  {schoolName} • المادة: {activeTeacher.subject || '—'} • النصاب: {activeTeacher.assigned_count} / {activeTeacher.weekly_quota} حصة
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-[#EEF5F2] dark:bg-[#14171A] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold">
                    <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] w-24">اليوم</th>
                    {periods.map((p) => (
                      <th key={p} className="py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036]">
                        الحصة {PERIOD_LABELS[p]}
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
                        const entry = teacherEntryMap[`${day.key}:${p}`];
                        return (
                          <td
                            key={p}
                            className="p-2 border border-[#CBD5E1] dark:border-[#2B3036] min-w-[105px] h-[58px]"
                          >
                            {entry ? (
                              <div>
                                <div className="font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                                  {entry.classroom_name}
                                </div>
                                <div className="text-[10.5px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                                  {entry.subject}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#CBD5E1] dark:text-[#334155]">—</span>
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
      )}

      {/* Weekly Quota Monitor Table for All Teachers */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold text-xs text-[#1F3A5F] dark:text-[#93C5FD]">
          متابعة النصاب الأسبوعي وحصص الانتظار لجميع المعلمين
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
              <tr>
                <th className="py-2.5 px-3">المعلم</th>
                <th className="py-2.5 px-3">المادة</th>
                <th className="py-2.5 px-3">الحصص الموزّعة / النصاب</th>
                <th className="py-2.5 px-3">المتبقي</th>
                <th className="py-2.5 px-3">انتظار هذا الشهر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {teachers.map((t) => {
                const remaining = t.weekly_quota - t.assigned_count;
                const overloaded = remaining < 0;
                return (
                  <tr key={t.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-2.5 px-3 font-semibold">{t.name}</td>
                    <td className="py-2.5 px-3 text-[#5A6577]">{t.subject || '—'}</td>
                    <td className="py-2.5 px-3 font-mono font-bold">
                      <span className={overloaded ? 'text-[#B91C1C]' : 'text-[#1B5E4B] dark:text-[#7AC7AE]'}>
                        {t.assigned_count} / {t.weekly_quota}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {overloaded ? (
                        <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C] text-[10.5px] font-bold">
                          فائض ({Math.abs(remaining)})
                        </span>
                      ) : (
                        <span className="text-[#5A6577]">{remaining} حصة</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#1F3A5F] dark:text-[#93C5FD]">
                      {t.monthly_waitings} حصة
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <TimetableStampFooter />
      </div>
    </div>
  );
}
