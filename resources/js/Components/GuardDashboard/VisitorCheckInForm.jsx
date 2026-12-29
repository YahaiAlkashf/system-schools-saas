import React, { useState } from 'react';
import { UserPlusIcon } from '@heroicons/react/24/outline';

export default function VisitorCheckInForm({ onCheckIn }) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        visitor_name: '',
        national_id: '',
        phone: '',
        visitor_type: 'ولي أمر',
        purpose: '',
        host_person: '',
        notes: '',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onCheckIn(form);
            setForm({
                visitor_name: '',
                national_id: '',
                phone: '',
                visitor_type: 'ولي أمر',
                purpose: '',
                host_person: '',
                notes: '',
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
        >
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">تسجيل دخول زائر وإصدار تصريح رقمي</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                    required
                    type="text"
                    placeholder="اسم الزائر الرباعي"
                    value={form.visitor_name}
                    onChange={(e) => setForm({ ...form, visitor_name: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
                <input
                    type="text"
                    placeholder="رقم الهوية / الإقامة"
                    value={form.national_id}
                    onChange={(e) => setForm({ ...form, national_id: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
                <input
                    type="text"
                    placeholder="رقم الجوال"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
                <select
                    value={form.visitor_type}
                    onChange={(e) => setForm({ ...form, visitor_type: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                >
                    <option value="ولي أمر">ولي أمر</option>
                    <option value="مشرف تربوي">مشرف تربوي</option>
                    <option value="جهة حكومية / صحية">جهة حكومية / صحية</option>
                    <option value="صيانة / متعهد">صيانة / متعهد</option>
                    <option value="زائر آخر">زائر آخر</option>
                </select>
                <input
                    required
                    type="text"
                    placeholder="سبب الزيارة"
                    value={form.purpose}
                    onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
                <input
                    type="text"
                    placeholder="المطلوب مقابلته (المدير / الوكيل / الموجه)"
                    value={form.host_person}
                    onChange={(e) => setForm({ ...form, host_person: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                >
                    <UserPlusIcon className="h-4 w-4" />
                    {saving ? 'جاري التسجيل...' : 'تسجيل الدخول وإصدار تصريح'}
                </button>
            </div>
        </form>
    );
}
