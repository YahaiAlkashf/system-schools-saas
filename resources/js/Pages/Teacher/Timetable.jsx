import React from 'react';
import { Head } from '@inertiajs/react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import TodayScheduleCard from '../../Components/TeacherDashboard/TodayScheduleCard';

export default function TeacherTimetable({ entries, waiting }) {
    return (
        <TeacherLayout>
            <Head title="جدول الحصص والانتظار" />
            <div className="rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <h1 className="text-lg font-bold">جدول الحصص الأسبوعي وحصص الانتظار</h1>
                <p className="text-xs text-emerald-100">عرض الحصص المسندة وحصص الانتظار والتغطية اليومية</p>
            </div>
            <TodayScheduleCard schedule={entries} waitingAssignments={waiting} />
        </TeacherLayout>
    );
}
