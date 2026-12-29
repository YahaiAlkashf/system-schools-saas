import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    AcademicCapIcon,
    ArrowRightOnRectangleIcon,
    BriefcaseIcon,
    CalendarDaysIcon,
    Cog6ToothIcon,
    HomeIcon,
} from '@heroicons/react/24/outline';

export default function Sidebar() {
    const { url, props } = usePage();
    const user = props.auth?.user;
    const schoolName = user?.school?.name || 'بوابة المعلم والمنسّق';

    const navItem = (href, label, Icon) => {
        const active = url === href || (href !== '/teacher/dashboard' && url.startsWith(href));
        return (
            <Link
                href={href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    active
                        ? 'bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#252A30]'
                }`}
            >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
            </Link>
        );
    };

    return (
        <aside className="fixed start-0 top-0 z-40 flex h-screen w-64 flex-col justify-between border-e border-slate-200 bg-white dark:border-[#2B3036] dark:bg-[#1C2024]">
            <div>
                <div className="border-b border-slate-200 px-5 py-4 dark:border-[#2B3036]">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E4B] text-white">
                            <AcademicCapIcon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-slate-800 dark:text-white">{schoolName}</div>
                            <div className="truncate text-[11px] text-slate-500">{user?.name}</div>
                        </div>
                    </div>
                </div>

                <nav className="space-y-1 p-3">
                    {navItem('/teacher/dashboard', 'الرئيسية وملخص اليوم', HomeIcon)}
                    {navItem('/teacher/timetable', 'جدول الحصص والانتظار', CalendarDaysIcon)}
                    {navItem('/teacher/specialist-bag', 'حقيبتي التخصصية والسجلات', BriefcaseIcon)}
                    {navItem('/teacher/settings', 'الإعدادات والتوقيع الإلكتروني', Cog6ToothIcon)}
                </nav>
            </div>

            <div className="border-t border-slate-200 p-3 dark:border-[#2B3036]">
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                    <span>تسجيل الخروج</span>
                </Link>
            </div>
        </aside>
    );
}
