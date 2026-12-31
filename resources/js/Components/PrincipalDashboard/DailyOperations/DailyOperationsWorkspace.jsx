import React, { useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
    BoltIcon,
    ChartBarIcon,
    ExclamationTriangleIcon,
    PlusIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function DailyOperationsWorkspace({ schoolName, statuses = [] }) {
    const [governor, setGovernor] = useState({});
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');

    const logsPag = usePagination(logs, 10);

    const [form, setForm] = useState({
        log_date: new Date().toISOString().slice(0, 10),
        stage_name: 'المرحلة الابتدائية',
        present_count: 320,
        absent_count: 8,
        late_count: 5,
        discipline_incidents: 0,
        status: 'normal',
        notes: '',
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/daily-operations/data');
            setGovernor(data.governor || {});
            setLogs(data.logs || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/principal/daily-operations', form);
            setToast(data.message);
            await fetchData();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!(await confirmDialog('هل أنت متأكد من حذف سجل التشغيل اليومي؟'))) return;
        await axios.delete(`/principal/daily-operations/${id}`);
        await fetchData();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <BoltIcon className="h-6 w-6 text-amber-300" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">غرفة العمليات اليومية ومؤشر الحاكم الذكي (AI Governor)</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — متابعة الحضور والانضباط عبر المراحل وتصعيد الاستثناءات فقط لقائد المدرسة
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-white/15 px-5 py-2.5 text-center">
                    <div className="text-[11px] text-emerald-100">درجة الحاكم الذكي اليوم</div>
                    <div className="text-2xl font-extrabold text-amber-300">{governor.score ?? 0} / 100</div>
                </div>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">نسبة الحضور اليومي</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{governor.attendance_rate ?? 0}%</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">تنبيهات «نَبِّهْ» المفتوحة</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{governor.open_warnings ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">اعتمادات بانتظار القائد</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{governor.pending_approvals ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">التصعيدات الحرجة</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{governor.escalations ?? 0}</div>
                </div>
            </div>

            {/* AI Governor Recommendations */}
            {(governor.recommendations || []).length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-[#232018]">
                    <h2 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                        <ExclamationTriangleIcon className="h-4 w-4" />
                        قرارات وتوصيات الحاكم الذكي الفورية
                    </h2>
                    <ul className="list-disc space-y-1 pr-5 text-xs text-amber-900 dark:text-amber-100">
                        {governor.recommendations.map((rec, i) => (
                            <li key={i}>{rec}</li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        رصد يومي جديد للمرحلة
                    </h2>

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            required
                            type="date"
                            value={form.log_date}
                            onChange={(e) => setForm({ ...form, log_date: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                        <select
                            value={form.stage_name}
                            onChange={(e) => setForm({ ...form, stage_name: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="رياض الأطفال والطفولة المبكرة">رياض الأطفال</option>
                            <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
                            <option value="المرحلة المتوسطة">المرحلة المتوسطة</option>
                            <option value="المرحلة الثانوية">المرحلة الثانوية</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                            <label className="mb-1 block text-slate-500">الحضور</label>
                            <input
                                type="number"
                                min={0}
                                value={form.present_count}
                                onChange={(e) => setForm({ ...form, present_count: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-[#2B3036] dark:bg-[#161A1E]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-slate-500">الغياب</label>
                            <input
                                type="number"
                                min={0}
                                value={form.absent_count}
                                onChange={(e) => setForm({ ...form, absent_count: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-[#2B3036] dark:bg-[#161A1E]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-slate-500">التأخر الصباحي</label>
                            <input
                                type="number"
                                min={0}
                                value={form.late_count}
                                onChange={(e) => setForm({ ...form, late_count: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-[#2B3036] dark:bg-[#161A1E]"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-slate-500">مخالفات سلوكية</label>
                            <input
                                type="number"
                                min={0}
                                value={form.discipline_incidents}
                                onChange={(e) => setForm({ ...form, discipline_incidents: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-[#2B3036] dark:bg-[#161A1E]"
                            />
                        </div>
                    </div>

                    <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    >
                        {statuses.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </select>

                    <textarea
                        rows={2}
                        placeholder="ملاحظات ميدانية..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري التسجيل...' : 'حفظ الرصد اليومي'}
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <ChartBarIcon className="h-5 w-5 text-[#1B5E4B]" />
                        سجل الرصد التفصيلي ({logs.length})
                    </h2>
                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : logs.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">لا توجد سجلات رصد يومية بعد.</p>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead className="bg-slate-50 text-slate-500 dark:bg-[#252A30]">
                                    <tr>
                                        <th className="px-3 py-2">التاريخ</th>
                                        <th className="px-3 py-2">المرحلة</th>
                                        <th className="px-3 py-2">الحضور/الغياب</th>
                                        <th className="px-3 py-2">التأخر</th>
                                        <th className="px-3 py-2">الحالة</th>
                                        <th className="px-3 py-2"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                    {logsPag.paginatedItems.map((l) => (
                                        <tr key={l.id}>
                                            <td className="px-3 py-2">{l.log_date}</td>
                                            <td className="px-3 py-2 font-bold">{l.stage_name}</td>
                                            <td className="px-3 py-2">{l.present_count} / {l.absent_count}</td>
                                            <td className="px-3 py-2">{l.late_count}</td>
                                            <td className="px-3 py-2">
                                                <span className={`rounded-full px-2 py-0.5 font-bold ${
                                                    l.status === 'critical'
                                                        ? 'bg-rose-50 text-rose-700'
                                                        : l.status === 'warning'
                                                        ? 'bg-amber-50 text-amber-800'
                                                        : 'bg-emerald-50 text-emerald-700'
                                                }`}>
                                                    {l.status_label}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(l.id)}
                                                    className="text-rose-500 hover:text-rose-700"
                                                >
                                                    <TrashIcon className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <TablePagination
                            page={logsPag.page}
                            totalPages={logsPag.totalPages}
                            totalItems={logsPag.totalItems}
                            perPage={logsPag.perPage}
                            onPageChange={logsPag.setPage}
                        />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
