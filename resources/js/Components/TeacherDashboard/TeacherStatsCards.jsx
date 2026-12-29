import React from 'react';

export default function TeacherStatsCards({ profile, stats }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="text-[11px] text-slate-500">الحصص الأسبوعية / النصاب</div>
                <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">
                    {stats.weekly_lessons ?? 0}{' '}
                    <span className="text-xs font-normal text-slate-400">/ {profile.weekly_quota ?? 24}</span>
                </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="text-[11px] text-slate-500">حصص الانتظار المسندة</div>
                <div className="mt-1 text-2xl font-bold text-amber-600">{stats.waiting_count ?? 0}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="text-[11px] text-slate-500">سجلاتي التخصصية الموثقة</div>
                <div className="mt-1 text-2xl font-bold text-indigo-600">{stats.bag_records_count ?? 0}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="text-[11px] text-slate-500">التوقيع الإلكتروني</div>
                <div className={`mt-1 text-base font-bold ${stats.has_signature ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {stats.has_signature ? 'معتمد ومفعّل ✓' : 'غير مسجل بعد'}
                </div>
            </div>
        </div>
    );
}
