import React from 'react';

const DAY_LABELS = {
    0: 'الأحد',
    1: 'الإثنين',
    2: 'الثلاثاء',
    3: 'الأربعاء',
    4: 'الخميس',
};

export default function TodayScheduleCard({ schedule = [], waitingAssignments = [] }) {
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-[#2B3036] dark:bg-[#1E2328]">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">جدولي الدراسي الأسبوعي</h2>
                {schedule.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        لم يتم إسناد حصص في الجدول المدرسي حتى الآن.
                    </div>
                ) : (
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                    <th className="py-2">اليوم</th>
                                    <th className="py-2">الحصة</th>
                                    <th className="py-2">المادة</th>
                                    <th className="py-2">الفصل</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                {schedule.map((e) => (
                                    <tr key={e.id}>
                                        <td className="py-2 font-bold text-[#1B5E4B]">{DAY_LABELS[e.day_of_week] || e.day_of_week}</td>
                                        <td className="py-2">الحصة {e.period_number}</td>
                                        <td className="py-2 font-bold text-slate-800 dark:text-white">{e.subject}</td>
                                        <td className="py-2 text-slate-500">{e.classroom}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-[#2B3036] dark:bg-[#1E2328]">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">حصص الانتظار المسندة إليّ</h2>
                {waitingAssignments.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">لا توجد حصص انتظار مسندة حالياً.</div>
                ) : (
                    <div className="mt-3 space-y-2">
                        {waitingAssignments.map((w) => (
                            <div
                                key={w.id}
                                className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs dark:border-amber-900/40 dark:bg-amber-950/20"
                            >
                                <div>
                                    <div className="font-bold text-slate-800 dark:text-white">
                                        {w.subject} — {w.classroom}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                        {w.date} • الحصة {w.period_number}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
