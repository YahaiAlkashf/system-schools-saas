import React from 'react';
import { Head } from '@inertiajs/react';
import { HeartIcon, PrinterIcon, StarIcon } from '@heroicons/react/24/outline';

export default function IrtiqaaPublicCard({ card }) {
    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
            <Head title={`بطاقة التقدم الأسري — ${card?.student_name || ''}`} />

            <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                <div className="bg-[#1B5E4B] p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                                <HeartIcon className="h-7 w-7 text-emerald-200" />
                            </div>
                            <div>
                                <div className="text-xs text-emerald-100">{card.school_name}</div>
                                <h1 className="text-lg font-bold">بطاقة التقدم الأسري «ارتقاء»</h1>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 print:hidden"
                        >
                            <PrinterIcon className="h-4 w-4" />
                            طباعة
                        </button>
                    </div>
                </div>

                <div className="space-y-6 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                        <div>
                            <div className="text-xs text-slate-400">الطالب</div>
                            <div className="text-lg font-bold text-slate-800">{card.student_name}</div>
                            {card.classroom_name && <div className="text-xs text-slate-500">{card.classroom_name}</div>}
                        </div>
                        <div className="text-left">
                            <div className="text-xs text-slate-400">الفترة</div>
                            <div className="text-sm font-bold text-[#1B5E4B]">{card.period_label}</div>
                            <div className="text-xs text-slate-400">{card.issued_at}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                        {[
                            { label: 'التحصيل الدراسي', val: card.academic_rating },
                            { label: 'السلوك والقيم', val: card.behavior_rating },
                            { label: 'الانضباط والمواظبة', val: card.attendance_rating },
                        ].map((m) => (
                            <div key={m.label} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                                <StarIcon className="mx-auto h-5 w-5 text-amber-500" />
                                <div className="mt-1 text-xl font-bold text-[#1B5E4B]">{m.val} / 5</div>
                                <div className="text-xs text-slate-500">{m.label}</div>
                            </div>
                        ))}
                    </div>

                    {card.strengths && (
                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                            <h2 className="mb-1 text-xs font-bold text-[#1B5E4B]">نقاط القوة والتميز</h2>
                            <p className="text-sm text-slate-700">{card.strengths}</p>
                        </div>
                    )}

                    {card.improvement_areas && (
                        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
                            <h2 className="mb-1 text-xs font-bold text-amber-800">جوانب التطوير المقترحة</h2>
                            <p className="text-sm text-slate-700">{card.improvement_areas}</p>
                        </div>
                    )}

                    {card.family_advice && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-4">
                            <h2 className="mb-2 text-xs font-bold text-[#1B5E4B]">توصية المستشار الأسري لولي الأمر</h2>
                            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{card.family_advice}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
