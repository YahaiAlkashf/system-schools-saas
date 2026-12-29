import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRightOnRectangleIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function GuardLayout({ schoolName, profile, children }) {
    return (
        <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-[#1A202C] dark:bg-[#14171A] dark:text-[#ECEFF4]">
            <header className="bg-[#1B5E4B] text-white shadow">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                            <ShieldCheckIcon className="h-6 w-6 text-emerald-200" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-bold">G</span>
                                <h1 className="text-base font-bold">بوابة الحارس والأمن المدرسي — {schoolName}</h1>
                            </div>
                            <p className="text-xs text-emerald-100">
                                {profile?.name} • <span className="font-mono" dir="ltr">{profile?.unified_staff_number}</span>
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
                    >
                        <ArrowRightOnRectangleIcon className="h-4 w-4" />
                        تسجيل الخروج
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">{children}</main>
        </div>
    );
}
