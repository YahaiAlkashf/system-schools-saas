import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { MegaphoneIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function MarketerPortal({ directorates = [], affiliate, leads: initialLeads = [] }) {
    const [leads, setLeads] = useState(initialLeads);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        school_name: '',
        directorate: directorates[0] || 'إدارة تعليم الرياض',
        contact_name: '',
        contact_phone: '',
        notes: '',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await axios.post(`/marketer/portal/${affiliate.portal_token}/leads`, form);
            setToast(res.data.message);
            setLeads((prev) => [
                {
                    id: res.data.lead.id,
                    school_name: form.school_name,
                    directorate: form.directorate,
                    status: 'trial',
                    trial_days: 30,
                    commission_amount: 0,
                },
                ...prev,
            ]);
            setForm({ ...form, school_name: '', contact_name: '', contact_phone: '', notes: '' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
            <Head title={`بوابة المسوق — ${affiliate.name}`} />

            <div className="mx-auto max-w-4xl space-y-6">
                <div className="rounded-3xl bg-[#1B5E4B] p-6 text-white shadow">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <MegaphoneIcon className="h-8 w-8 text-amber-300" />
                            <div>
                                <div className="text-xs text-emerald-100">بوابة المسوق المستقلة — منصة مِدراك</div>
                                <h1 className="text-xl font-bold">{affiliate.name}</h1>
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white/15 px-4 py-2 text-center">
                            <div className="text-[11px] text-emerald-100">كود التسويق النشط</div>
                            <div className="text-base font-extrabold text-amber-300">{affiliate.temp_code}</div>
                        </div>
                    </div>
                </div>

                {toast && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                        {toast}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                            <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                            تسجيل مدرسة جديدة (فترة مجانية 30 يوماً)
                        </h2>
                        <input
                            required
                            type="text"
                            placeholder="اسم المدرسة"
                            value={form.school_name}
                            onChange={(e) => setForm({ ...form, school_name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <select
                            value={form.directorate}
                            onChange={(e) => setForm({ ...form, directorate: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        >
                            {directorates.map((d) => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                        <input
                            required
                            type="text"
                            placeholder="اسم القائد / المسؤول"
                            value={form.contact_name}
                            onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <input
                            required
                            type="text"
                            placeholder="رقم الجوال"
                            value={form.contact_phone}
                            onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                        >
                            {saving ? 'جاري التسجيل...' : 'رفع ترشيح المدرسة'}
                        </button>
                    </form>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
                        <h2 className="mb-3 text-sm font-bold text-slate-800">
                            سجل المدارس المرشحة وكشف العمولات ({affiliate.commission_pct}% • المحصّل: {affiliate.total_earned} ر.س)
                        </h2>
                        {leads.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">لم تسجل أي مدرسة بعد.</p>
                        ) : (
                            <div className="space-y-2">
                                {leads.map((l) => (
                                    <div key={l.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                                        <div>
                                            <div className="font-bold">{l.school_name}</div>
                                            <div className="text-slate-400">{l.directorate} • تجربة {l.trial_days} يوماً</div>
                                        </div>
                                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B]">
                                            {l.status === 'trial' ? 'تحت التجربة' : l.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
