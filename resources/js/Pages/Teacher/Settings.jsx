import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import TeacherLayout from '../../Layouts/TeacherLayout';

export default function TeacherSettings({ profile }) {
    const [sigText, setSigText] = useState(profile.signature_data || '');
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/teacher/settings/signature', { signature_data: sigText });
            setToast(data.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <TeacherLayout>
            <Head title="إعدادات المعلم والتوقيع الإلكتروني" />
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <h1 className="text-base font-bold text-slate-800 dark:text-white">بياناتي والتوقيع الإلكتروني</h1>
                <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#14171A]">
                        <div className="text-slate-500">الاسم</div>
                        <div className="mt-0.5 font-bold">{profile.name}</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#14171A]">
                        <div className="text-slate-500">الرقم الموحد</div>
                        <div className="mt-0.5 font-mono font-bold text-[#1B5E4B]" dir="ltr">
                            {profile.unified_staff_number}
                        </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#14171A]">
                        <div className="text-slate-500">البريد الإلكتروني</div>
                        <div className="mt-0.5 font-bold">{profile.email}</div>
                    </div>
                </div>

                {toast && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
                        {toast}
                    </div>
                )}

                <form onSubmit={handleSave} className="mt-4 space-y-3">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        نص / بيانات التوقيع الإلكتروني
                    </label>
                    <input
                        required
                        type="text"
                        value={sigText}
                        onChange={(e) => setSigText(e.target.value)}
                        placeholder="اكتب اسمك المعتمد للتوقيع أو رابط التوقيع..."
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                        {saving ? 'جاري الحفظ...' : 'حفظ التوقيع الإلكتروني'}
                    </button>
                </form>
            </div>
        </TeacherLayout>
    );
}
