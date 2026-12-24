import { CheckCircleIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

const QUICK_STEPS = [0, 25, 50, 75, 100];

export default function ProfessionalBagItemCard({
    item,
    updating = false,
    onQuickProgress,
    onEdit,
    onDelete,
}) {
    const isCompleted = Number(item.completion_pct) >= 100;

    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-xs dark:border-[#2B3036] dark:bg-[#161A1E] space-y-3">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                            {item.section_label}
                        </span>
                        <span className="font-medium text-slate-500 dark:text-slate-400">
                            {item.target_person_name}
                        </span>
                        {item.due_date && (
                            <span className="font-mono text-[11px] text-slate-400">• {item.due_date}</span>
                        )}
                        {isCompleted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                <CheckCircleIcon className="h-3.5 w-3.5" />
                                مكتمل
                            </span>
                        )}
                    </div>
                    <div className="mt-1.5 font-bold text-slate-800 dark:text-white">{item.title}</div>
                    {item.notes && (
                        <div className="mt-1 text-slate-500 dark:text-slate-400">{item.notes}</div>
                    )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => onEdit(item)}
                        title="تعديل البند"
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-[#1B5E4B] dark:hover:bg-[#252A30] cursor-pointer"
                    >
                        <PencilSquareIcon className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(item)}
                        title="حذف البند"
                        className="rounded-md p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/30 cursor-pointer"
                    >
                        <TrashIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Progress bar + quick update buttons */}
            <div className="space-y-2 border-t border-slate-200/80 pt-2.5 dark:border-[#2B3036]">
                <div className="flex items-center justify-between gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-[#2B3036]">
                        <div
                            className="h-full rounded-full bg-[#1B5E4B] transition-all duration-200 dark:bg-[#2D8A6E]"
                            style={{ width: `${item.completion_pct}%` }}
                        />
                    </div>
                    <span className="font-mono text-xs font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] tabular-nums w-10 text-left">
                        {item.completion_pct}%
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10.5px] font-semibold text-slate-400 ml-1">تحديث سريع:</span>
                    {QUICK_STEPS.map((pct) => {
                        const active = Number(item.completion_pct) === pct;
                        return (
                            <button
                                key={pct}
                                type="button"
                                disabled={updating || active}
                                onClick={() => onQuickProgress(item, pct)}
                                className={`rounded-md px-2 py-0.5 text-[10.5px] font-mono font-bold transition cursor-pointer disabled:cursor-default ${
                                    active
                                        ? 'bg-[#1B5E4B] text-white'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:border-[#1B5E4B] hover:text-[#1B5E4B] dark:border-[#2B3036] dark:bg-[#1C2024] dark:text-slate-300'
                                }`}
                            >
                                {pct}%
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
