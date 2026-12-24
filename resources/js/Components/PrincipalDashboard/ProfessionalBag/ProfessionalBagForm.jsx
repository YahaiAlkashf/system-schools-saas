import { useMemo, useState } from 'react';
import { PencilSquareIcon, PlusIcon } from '@heroicons/react/24/outline';

const GROUP_SUGGESTIONS = [
    { id: 'grp_all', name: 'كافة المنسوبين', role_label: 'مجموعة' },
    { id: 'grp_teachers', name: 'هيئة التدريس', role_label: 'مجموعة' },
    { id: 'grp_committee', name: 'لجنة الاستعداد المدرسي', role_label: 'لجنة' },
];

export default function ProfessionalBagForm({
    form,
    setForm,
    sections = [],
    staffOptions = [],
    editingId = null,
    saving = false,
    onSubmit,
    onCancelEdit,
}) {
    const [showSuggestions, setShowSuggestions] = useState(false);

    const allOptions = useMemo(
        () => [...staffOptions, ...GROUP_SUGGESTIONS],
        [staffOptions]
    );

    const filteredOptions = useMemo(() => {
        const q = (form.target_person_name || '').trim().toLowerCase();
        if (!q) return allOptions.slice(0, 12);
        return allOptions.filter(
            (o) =>
                o.name.toLowerCase().includes(q) ||
                (o.role_label && o.role_label.toLowerCase().includes(q))
        );
    }, [allOptions, form.target_person_name]);

    return (
        <form
            onSubmit={onSubmit}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] print:hidden"
        >
            <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                    {editingId ? (
                        <>
                            <PencilSquareIcon className="h-5 w-5 text-[#1B5E4B]" />
                            <span>تعديل البند / الخطة المهنية</span>
                        </>
                    ) : (
                        <>
                            <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                            <span>إضافة بند / خطة مهنية</span>
                        </>
                    )}
                </h2>
                {editingId && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                        إلغاء التعديل
                    </button>
                )}
            </div>

            <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    المحور *
                </label>
                <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                >
                    {sections.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="relative">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    المعلم / الإداري / اللجنة المستهدفة
                </label>
                <input
                    type="text"
                    autoComplete="off"
                    placeholder="اختر من منسوبي المدرسة أو اكتب اسم لجنة..."
                    value={form.target_person_name}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                    onChange={(e) => {
                        setForm({ ...form, target_person_name: e.target.value });
                        setShowSuggestions(true);
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                />
                {showSuggestions && filteredOptions.length > 0 && (
                    <div className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-lg dark:divide-[#2B3036] dark:border-[#2B3036] dark:bg-[#1C2024]">
                        {filteredOptions.map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    setForm((prev) => ({ ...prev, target_person_name: opt.name }));
                                    setShowSuggestions(false);
                                }}
                                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-right text-xs hover:bg-emerald-50 dark:hover:bg-[#1F332C] cursor-pointer"
                            >
                                <span className="font-semibold text-slate-800 dark:text-slate-100">
                                    {opt.name}
                                </span>
                                <span className="text-[10px] text-slate-400">{opt.role_label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    عنوان البند أو الخطة *
                </label>
                <input
                    required
                    type="text"
                    placeholder="عنوان البند أو الخطة..."
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                />
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        تاريخ الاستحقاق
                    </label>
                    <input
                        type="date"
                        value={form.due_date}
                        onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        نسبة الإنجاز ({form.completion_pct}%)
                    </label>
                    <input
                        type="number"
                        min={0}
                        max={100}
                        value={form.completion_pct}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                completion_pct: Math.max(0, Math.min(100, Number(e.target.value || 0))),
                            })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />
                </div>
            </div>

            <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={form.completion_pct}
                onChange={(e) => setForm({ ...form, completion_pct: Number(e.target.value) })}
                className="w-full accent-[#1B5E4B] cursor-pointer"
            />

            <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    ملاحظات وتوصيات
                </label>
                <textarea
                    rows={2}
                    placeholder="ملاحظات وتوصيات..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                />
            </div>

            <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50 cursor-pointer"
            >
                {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'حفظ البند'}
            </button>
        </form>
    );
}
