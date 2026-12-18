import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const user = usePage().props.auth?.user;

    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-800">
            <Head title="منصة مِدراك التعليمية" />
            <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-lg text-center space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B5E4B] text-white text-2xl font-bold">
                    م
                </div>
                <div>
                    <h1 className="text-xl font-bold text-[#1B5E4B]">أهلاً بك، {user?.name || 'مستخدم المنصة'}</h1>
                    <p className="mt-1 text-xs text-slate-500">
                        تم تسجيل دخولك بنجاح إلى منصة مِدراك التعليمية الذكية.
                    </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link href="/profile" className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                        الملف الشخصي
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post(route('logout'))}
                        className="rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                    >
                        تسجيل الخروج
                    </button>
                </div>
            </div>
        </div>
    );
}
