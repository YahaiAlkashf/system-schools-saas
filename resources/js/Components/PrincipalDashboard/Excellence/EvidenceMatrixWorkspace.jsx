import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ChartBarSquareIcon, SparklesIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function EvidenceMatrixWorkspace({ schoolName }) {
    const [tab, setTab] = useState('innovative');
    const [matrix, setMatrix] = useState([]);
    const [innovative, setInnovative] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState('');

    const matrixPag = usePagination(matrix, 10);

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/evidence-matrix/data');
            setMatrix(data.matrix || []);
            setInnovative(data.innovative || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSeedInnovative = async () => {
        setSeeding(true);
        try {
            const { data } = await axios.post('/principal/evidence-matrix/seed-innovative');
            setToast(data.message);
            await fetchData();
        } finally {
            setSeeding(false);
        }
    };

    const handleUpdateKpi = async (kpi, score) => {
        const { data } = await axios.put(`/principal/evidence-matrix/innovative/${kpi.id}`, {
            score_pct: Number(score),
        });
        setToast(data.message);
        await fetchData();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <ChartBarSquareIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">مصفوفة ربط الشواهد بالمؤشرات + الـ 23 مؤشراً مبتكراً (M1–M23)</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — ربط مؤشرات ETEC بالحقائب التنظيمية واكتشاف فجوات الاعتماد تلقائياً
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleSeedInnovative}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
                >
                    <SparklesIcon className="h-4 w-4" />
                    {seeding ? 'جاري التحميل...' : 'تحميل المؤشرات المبتكرة الـ 23'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">مؤشرات ETEC المربوطة</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total_etec ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">فجوات شواهد / أداء</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{stats.with_gaps ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">المؤشرات المبتكرة</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{stats.innovative_count ?? 0} / 23</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">متوسط المؤشرات المبتكرة</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.innovative_avg ?? 0}%</div>
                </div>
            </div>

            <div className="flex gap-2 border-b border-slate-200 pb-2">
                <button
                    type="button"
                    onClick={() => setTab('innovative')}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'innovative' ? 'bg-[#1B5E4B] text-white' : 'bg-white text-slate-600'}`}
                >
                    المؤشرات المبتكرة (M1–M23)
                </button>
                <button
                    type="button"
                    onClick={() => setTab('matrix')}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'matrix' ? 'bg-[#1B5E4B] text-white' : 'bg-white text-slate-600'}`}
                >
                    مصفوفة ربط الشواهد بالحقائب
                </button>
            </div>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
                    جاري التحميل...
                </div>
            ) : tab === 'innovative' ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    {innovative.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            اضغط «تحميل المؤشرات المبتكرة الـ 23» لإدراج المنظومة المبتكرة كاملة.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {innovative.map((k) => (
                                <div key={k.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs dark:border-[#2B3036]">
                                    <div>
                                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-bold text-[#1B5E4B]">{k.code}</span>
                                        <span className="mr-2 font-bold text-slate-800 dark:text-white">{k.title}</span>
                                        <div className="mt-1 text-[11px] text-slate-400">{k.category}</div>
                                    </div>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        defaultValue={k.score_pct}
                                        onBlur={(e) => {
                                            if (Number(e.target.value) !== k.score_pct) {
                                                handleUpdateKpi(k, e.target.value);
                                            }
                                        }}
                                        className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center font-bold text-[#1B5E4B]"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    {matrix.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            لا توجد مؤشرات ETEC محمّلة بعد — قم بتحميل المؤشرات الـ 52 من صفحة التميز المؤسسي.
                        </p>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2">الرمز</th>
                                        <th className="px-3 py-2">المؤشر</th>
                                        <th className="px-3 py-2">الحقيبة المرتبطة</th>
                                        <th className="px-3 py-2">الشواهد</th>
                                        <th className="px-3 py-2">الحالة</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {matrixPag.paginatedItems.map((m) => (
                                        <tr key={m.id}>
                                            <td className="px-3 py-2 font-bold">{m.code}</td>
                                            <td className="px-3 py-2">{m.title}</td>
                                            <td className="px-3 py-2 text-[#1B5E4B]">{m.toolkit_label}</td>
                                            <td className="px-3 py-2">{m.evidences_count}</td>
                                            <td className="px-3 py-2">
                                                <span className={`rounded-full px-2 py-0.5 font-bold ${m.has_gap ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                                                    {m.has_gap ? 'فجوة شاهد' : 'مكتمل'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <TablePagination
                            page={matrixPag.page}
                            totalPages={matrixPag.totalPages}
                            totalItems={matrixPag.totalItems}
                            perPage={matrixPag.perPage}
                            onPageChange={matrixPag.setPage}
                        />
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
