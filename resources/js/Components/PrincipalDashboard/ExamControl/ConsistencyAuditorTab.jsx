import React from 'react';
import {
    CheckCircleIcon,
    ExclamationTriangleIcon,
    InformationCircleIcon,
    XCircleIcon,
} from '@heroicons/react/24/outline';

export default function ConsistencyAuditorTab({ audit, onJumpToCode }) {
    const issues = audit?.issues || [];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div>
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                        مدقق التناقضات العابر للنماذج الـ 110
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        فحص آلي لتطابق أعداد الحاضرين والغائبين وأوراق الإجابة والبيانات الموحدة قبل إصدار حزمة الإغلاق.
                    </p>
                </div>
                <div className="rounded-xl bg-[#EEF5F2] px-4 py-2 text-center">
                    <div className="text-[10px] font-bold text-[#1B5E4B]">نسبة الاتساق</div>
                    <div className="text-xl font-extrabold text-[#1B5E4B]">
                        {audit?.score_pct ?? 100}%{' '}
                        <span className="text-[11px] font-normal">
                            ({audit?.checks_passed ?? 0}/{audit?.checks_total ?? 0})
                        </span>
                    </div>
                </div>
            </div>

            {issues.length === 0 ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-xs font-bold text-emerald-800">
                    <CheckCircleIcon className="h-6 w-6 text-emerald-600" />
                    جميع نماذج الكنترول متسقة 100% ولا توجد أي تناقضات — جاهز لإصدار حزمة الإغلاق A4!
                </div>
            ) : (
                <div className="space-y-2.5">
                    {issues.map((issue, idx) => {
                        const isErr = issue.severity === 'error';
                        const isWarn = issue.severity === 'warning';
                        return (
                            <div
                                key={idx}
                                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                                    isErr
                                        ? 'border-rose-200 bg-rose-50/70 text-rose-900'
                                        : isWarn
                                          ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                                          : 'border-sky-200 bg-sky-50/70 text-sky-900'
                                }`}
                            >
                                <div className="flex items-start gap-2.5">
                                    {isErr ? (
                                        <XCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                                    ) : isWarn ? (
                                        <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                                    ) : (
                                        <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                                    )}
                                    <div>
                                        <div className="text-xs font-bold">{issue.title}</div>
                                        <p className="mt-0.5 text-[11px] opacity-85">{issue.details}</p>
                                    </div>
                                </div>
                                {issue.record_code && (
                                    <button
                                        type="button"
                                        onClick={() => onJumpToCode(issue.record_code)}
                                        className="rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold shadow-sm hover:bg-slate-50"
                                    >
                                        فتح النموذج ({issue.record_code})
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
