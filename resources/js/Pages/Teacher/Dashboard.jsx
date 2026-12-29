import React from 'react';
import { Head, Link } from '@inertiajs/react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import TeacherStatsCards from '../../Components/TeacherDashboard/TeacherStatsCards';
import TodayScheduleCard from '../../Components/TeacherDashboard/TodayScheduleCard';

export default function TeacherDashboard({ schoolName, profile, stats, schedule, waitingAssignments }) {
    return (
        <TeacherLayout>
            <Head title="بوابة المعلم والمنسوبين التخصصيين" />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-white/20 px-2 py-0.5 font-mono text-[11px] font-extrabold">
                            {profile.staff_type_code} • {profile.staff_type_label}
                        </span>
                        <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-[11px]" dir="ltr">
                            {profile.unified_staff_number}
                        </span>
                    </div>
                    <h1 className="mt-1.5 text-lg font-bold">مرحباً، {profile.name}</h1>
                    <p className="text-xs text-emerald-100">
                        {schoolName} {profile.subject ? `• التخصص: ${profile.subject}` : ''}
                    </p>
                </div>

                <Link
                    href="/teacher/specialist-bag"
                    className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1B5E4B] hover:bg-emerald-50"
                >
                    فتح حقيبتي ({profile.specialist_toolkit_code}. {profile.specialist_toolkit_label})
                </Link>
            </div>

            <TeacherStatsCards profile={profile} stats={stats} />
            <TodayScheduleCard schedule={schedule} waitingAssignments={waitingAssignments} />
        </TeacherLayout>
    );
}
