import React from 'react';
import Sidebar from '../Components/TeacherDashboard/Common/Sidebar';

export default function TeacherLayout({ children }) {
    return (
        <div
            dir="rtl"
            className="min-h-screen flex flex-row bg-[#F7F8FA] text-[#1A202C] antialiased dark:bg-[#14171A] dark:text-[#ECEFF4]"
        >
            <Sidebar />
            <div className="ps-64 flex-1 flex flex-col min-h-screen min-w-0">
                <main className="flex-1 p-6 sm:p-8">
                    <div className="mx-auto w-full max-w-6xl space-y-5">{children}</div>
                </main>
            </div>
        </div>
    );
}
