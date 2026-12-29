import React, { useMemo, useState } from 'react';
import { MagnifyingGlassIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

export default function BulletinsTab({ bulletins, targetGroups, onDispatchBulletin }) {
    const [search, setSearch] = useState('');
    const [targetFilter, setTargetFilter] = useState('ALL');
    const [busyId, setBusyId] = useState(null);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return bulletins.filter((b) => {
            if (targetFilter !== 'ALL' && b.target_group !== targetFilter) return false;
            if (q && !b.title.toLowerCase().includes(q) && !b.body.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [bulletins, search, targetFilter]);

    const handleSend = async (id, channel) => {
        setBusyId(`${id}-${channel}`);
        try {
            await onDispatchBulletin(id, channel);
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    مكتبة 100 نشرة وتنبيه (نشرات يوم الخميس)
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <MagnifyingGlassIcon className="pointer-events-none absolute start-2.5 top-2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="بحث في الـ 100 نشرة..."
                            className="rounded-xl border border-slate-200 py-1.5 pe-3 ps-8 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <select
                        value={targetFilter}
                        onChange={(e) => setTargetFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        <option value="ALL">جميع الفئات</option>
                        {targetGroups.map((g) => (
                            <option key={g.value} value={g.value}>
                                {g.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {filtered.slice(0, 40).map((b) => (
                    <div
                        key={b.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 p-3.5 dark:border-[#2B3036]"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-800 dark:text-white">{b.title}</span>
                                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-[#252A30] dark:text-slate-300">
                                    {b.target_label}
                                </span>
                            </div>
                            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{b.body}</p>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-[#2B3036]">
                            <span className="text-[10px] text-slate-400">
                                مرات الإرسال: <strong className="text-emerald-600">{b.dispatched_count}</strong>
                                {b.last_dispatched_at ? ` • آخر إرسال: ${b.last_dispatched_at}` : ''}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={busyId === `${b.id}-internal`}
                                    onClick={() => handleSend(b.id, 'internal')}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B] hover:bg-[#1B5E4B] hover:text-white"
                                >
                                    <PaperAirplaneIcon className="h-3.5 w-3.5" />
                                    تعميم داخلي
                                </button>
                                <button
                                    type="button"
                                    disabled={busyId === `${b.id}-whatsapp`}
                                    onClick={() => handleSend(b.id, 'whatsapp')}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                                >
                                    واتساب
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {filtered.length > 40 && (
                <p className="text-center text-[11px] text-slate-400">
                    يُعرض أول 40 نشرة من أصل {filtered.length} — استخدم البحث أو التصفية للوصول السريع لأي نشرة.
                </p>
            )}
        </div>
    );
}
