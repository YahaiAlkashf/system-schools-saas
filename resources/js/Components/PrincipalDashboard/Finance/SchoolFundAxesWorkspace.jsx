import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BanknotesIcon, CheckCircleIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function SchoolFundAxesWorkspace({ schoolName }) {
    const [axes, setAxes] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/school-fund-axes/data');
            setAxes(data.axes || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSeed = async () => {
        setSeeding(true);
        try {
            const { data } = await axios.post('/principal/school-fund-axes/seed-defaults');
            setToast(data.message);
            await fetchData();
        } finally {
            setSeeding(false);
        }
    };

    const handleSaveAxis = async (axis, patch = {}) => {
        const payload = {
            allocated_amount: patch.allocated_amount ?? axis.allocated_amount,
            spent_amount: patch.spent_amount ?? axis.spent_amount,
            committee_decision: patch.committee_decision ?? axis.committee_decision,
            is_approved: patch.is_approved ?? axis.is_approved,
        };
        const { data } = await axios.put(`/principal/school-fund-axes/${axis.id}`, payload);
        setToast(data.message);
        await fetchData();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <BanknotesIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">حقيبة الصندوق المدرسي والميزانية (17 محوراً معتمداً)</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — حوكمة بنود الصندوق المدرسي، قرارات اللجنة، والمطابقة المالية
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleSeed}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
                >
                    <SparklesIcon className="h-4 w-4" />
                    {seeding ? 'جاري التفعيل...' : 'تفعيل المحاور الـ 17'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">المحاور المفعّلة</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total_axes ?? 0} / 17</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">محاور معتمدة</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.approved_axes ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي المخصص (ر.س)</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{stats.total_allocated ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي المنصرف (ر.س)</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.total_spent ?? 0}</div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                {loading ? (
                    <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                ) : axes.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                        اضغط «تفعيل المحاور الـ 17» لتحميل جميع محاور الصندوق المدرسي.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {axes.map((a) => (
                            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs dark:border-[#2B3036]">
                                <div className="min-w-[240px] flex-1">
                                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-bold text-[#1B5E4B]">
                                        محور {a.axis_number}
                                    </span>
                                    <span className="mr-2 font-bold text-slate-800 dark:text-white">{a.title}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <input
                                        type="number"
                                        min={0}
                                        defaultValue={a.allocated_amount}
                                        onBlur={(e) => {
                                            if (Number(e.target.value) !== a.allocated_amount) {
                                                handleSaveAxis(a, { allocated_amount: Number(e.target.value) });
                                            }
                                        }}
                                        placeholder="المخصص"
                                        className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-center"
                                    />
                                    <input
                                        type="number"
                                        min={0}
                                        defaultValue={a.spent_amount}
                                        onBlur={(e) => {
                                            if (Number(e.target.value) !== a.spent_amount) {
                                                handleSaveAxis(a, { spent_amount: Number(e.target.value) });
                                            }
                                        }}
                                        placeholder="المنصرف"
                                        className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-center"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleSaveAxis(a, { is_approved: !a.is_approved })}
                                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${
                                            a.is_approved
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        <CheckCircleIcon className="h-4 w-4" />
                                        {a.is_approved ? 'معتمد' : 'اعتماد'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
