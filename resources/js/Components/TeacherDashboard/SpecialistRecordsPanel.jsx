import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function SpecialistRecordsPanel({ staffType }) {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');
    const [form, setForm] = useState({
        record_title: '',
        record_date: new Date().toISOString().slice(0, 10),
        summary: '',
        notes: '',
    });

    const loadRecords = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/teacher/specialist-bag/records');
            setRecords(data.records || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRecords();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/teacher/specialist-bag/records', form);
            setToast(data.message);
            setForm({ record_title: '', record_date: new Date().toISOString().slice(0, 10), summary: '', notes: '' });
            await loadRecords();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('هل تريد حذف هذا السجل؟')) return;
        const { data } = await axios.delete(`/teacher/specialist-bag/records/${id}`);
        setToast(data.message);
        await loadRecords();
    };

    return (
        <div className="space-y-5">
            <div className="rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white/20 px-2 py-0.5 font-mono text-[11px] font-extrabold">
                        {staffType.code} • حقيبة {staffType.bag_id}
                    </span>
                    <h1 className="text-lg font-bold">{staffType.bag_label}</h1>
                </div>
                <p className="mt-1 text-xs text-emerald-100">{staffType.bag_description}</p>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
            >
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">توثيق سجل / مبادرة جديدة في حقيبتي</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                        required
                        type="text"
                        placeholder="عنوان السجل أو النشاط المنجز"
                        value={form.record_title}
                        onChange={(e) => setForm({ ...form, record_title: e.target.value })}
                        className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <input
                        type="date"
                        value={form.record_date}
                        onChange={(e) => setForm({ ...form, record_date: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <textarea
                    required
                    rows={3}
                    placeholder="تفاصيل التنفيذ والشواهد والمخرجات..."
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                        <PlusIcon className="h-4 w-4" />
                        {saving ? 'جاري الحفظ...' : 'حفظ وتوثيق السجل'}
                    </button>
                </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <h2 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
                    سجلاتي الموثقة ({records.length})
                </h2>
                {loading ? (
                    <div className="py-6 text-center text-xs text-slate-400">جاري التحميل...</div>
                ) : records.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">لا توجد سجلات موثقة في حقيبتك بعد.</div>
                ) : (
                    <div className="space-y-2.5">
                        {records.map((r) => (
                            <div
                                key={r.id}
                                className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-slate-200 p-3.5 dark:border-[#2B3036]"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-[10px] font-bold text-[#1B5E4B]">{r.record_code}</span>
                                        <span className="text-xs font-bold text-slate-800 dark:text-white">{r.record_title}</span>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.summary}</p>
                                    <span className="text-[10px] text-slate-400">{r.record_date}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(r.id)}
                                    className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
