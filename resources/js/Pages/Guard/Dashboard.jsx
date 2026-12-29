import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import GuardLayout from '../../Layouts/GuardLayout';
import VisitorCheckInForm from '../../Components/GuardDashboard/VisitorCheckInForm';
import VisitorsLogTable from '../../Components/GuardDashboard/VisitorsLogTable';

export default function GuardDashboard({ schoolName, profile }) {
    const [visitors, setVisitors] = useState([]);
    const [stats, setStats] = useState({ inside_now: 0, today_total: 0 });
    const [toast, setToast] = useState('');

    const loadVisitors = async () => {
        const { data } = await axios.get('/guard/visitors');
        setVisitors(data.visitors || []);
        setStats(data.stats || { inside_now: 0, today_total: 0 });
    };

    useEffect(() => {
        loadVisitors();
    }, []);

    const handleCheckIn = async (form) => {
        const { data } = await axios.post('/guard/visitors', form);
        setToast(data.message);
        await loadVisitors();
    };

    const handleCheckOut = async (id) => {
        const { data } = await axios.post(`/guard/visitors/${id}/check-out`);
        setToast(data.message);
        await loadVisitors();
    };

    return (
        <GuardLayout schoolName={schoolName} profile={profile}>
            <Head title="بوابة الحارس والأمن المدرسي" />

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">زوار متواجدون داخل المدرسة الآن</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.inside_now}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي زوار اليوم</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.today_total}</div>
                </div>
            </div>

            <VisitorCheckInForm onCheckIn={handleCheckIn} />
            <VisitorsLogTable visitors={visitors} onCheckOut={handleCheckOut} />
        </GuardLayout>
    );
}
