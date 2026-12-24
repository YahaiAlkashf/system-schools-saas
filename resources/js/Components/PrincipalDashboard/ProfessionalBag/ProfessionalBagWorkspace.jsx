import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { BriefcaseIcon, PrinterIcon } from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';
import ProfessionalBagForm from './ProfessionalBagForm';
import ProfessionalBagItemCard from './ProfessionalBagItemCard';
import ProfessionalBagPrintModal from './ProfessionalBagPrintModal';

export default function ProfessionalBagWorkspace({ schoolName, sections = [], staffOptions = [] }) {
    const [items, setItems] = useState([]);
    const [stats, setStats] = useState({});
    const [sectionFilter, setSectionFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [showPrint, setShowPrint] = useState(false);
    const [toast, setToast] = useState('');

    const buildEmptyForm = (defaultSection) => ({
        section: defaultSection || sections[0]?.value || 'start_of_year',
        target_person_name: '',
        title: '',
        due_date: '',
        completion_pct: 50,
        notes: '',
    });

    const [form, setForm] = useState(() => buildEmptyForm());

    const showMessage = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3500);
    };

    const fetchItems = useCallback(async (sec = sectionFilter) => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/professional-bag/records', {
                params: sec ? { section: sec } : {},
            });
            setItems(data.items || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    }, [sectionFilter]);

    useEffect(() => {
        fetchItems(sectionFilter);
    }, [sectionFilter, fetchItems]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                due_date: form.due_date || null,
            };
            const { data } = editingId
                ? await axios.put(`/principal/professional-bag/${editingId}`, payload)
                : await axios.post('/principal/professional-bag', payload);

            showMessage(data.message || 'تم حفظ البند بنجاح.');
            setEditingId(null);
            setForm(buildEmptyForm(form.section));
            await fetchItems();
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setForm({
            section: item.section,
            target_person_name: item.target_person_name === 'كافة المنسوبين' ? '' : item.target_person_name,
            title: item.title,
            due_date: item.due_date || '',
            completion_pct: item.completion_pct,
            notes: item.notes || '',
        });
    };

    const handleQuickProgress = async (item, nextPct) => {
        setUpdatingId(item.id);
        try {
            const { data } = await axios.put(`/principal/professional-bag/${item.id}`, {
                completion_pct: nextPct,
            });
            showMessage(data.message || `تم تحديث نسبة الإنجاز إلى ${nextPct}%.`);
            await fetchItems();
        } finally {
            setUpdatingId(null);
        }
    };

    const handleDelete = async (item) => {
        if (!(await confirmDialog(`هل أنت متأكد من حذف البند «${item.title}»؟`))) return;
        await axios.delete(`/principal/professional-bag/${item.id}`);
        if (editingId === item.id) {
            setEditingId(null);
            setForm(buildEmptyForm());
        }
        showMessage('تم حذف البند بنجاح.');
        await fetchItems();
    };

    const activeSectionLabel =
        sections.find((s) => s.value === sectionFilter)?.label || 'جميع المحاور الثلاثة';

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow print:hidden">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <BriefcaseIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">الحقيبة المتكاملة لبداية العام والانضباط الوظيفي والتطوير المهني</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — 3 محاور مترابطة لجاهزية العام، الانضباط الوظيفي، وخطط التطوير الفردية
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowPrint(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25 cursor-pointer"
                >
                    <PrinterIcon className="h-4 w-4" />
                    <span>طباعة التقرير A4</span>
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 print:hidden">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 print:hidden">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">متوسط الإنجاز العام</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B] tabular-nums">{stats.avg_completion ?? 0}%</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">بداية العام</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600 tabular-nums">{stats.start_of_year ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">الانضباط الوظيفي</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600 tabular-nums">{stats.staff_discipline ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">التطوير المهني الفردي</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">{stats.professional_dev ?? 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 print:hidden">
                <ProfessionalBagForm
                    form={form}
                    setForm={setForm}
                    sections={sections}
                    staffOptions={staffOptions}
                    editingId={editingId}
                    saving={saving}
                    onSubmit={handleSubmit}
                    onCancelEdit={() => {
                        setEditingId(null);
                        setForm(buildEmptyForm());
                    }}
                />

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                            البنود والخطط ({items.length})
                        </h2>
                        <select
                            value={sectionFilter}
                            onChange={(e) => setSectionFilter(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="">جميع المحاور الثلاثة</option>
                            {sections.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : items.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">
                            لا توجد بنود مسجلة بعد. أضف أول بند من النموذج الجانبي.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {items.map((item) => (
                                <ProfessionalBagItemCard
                                    key={item.id}
                                    item={item}
                                    updating={updatingId === item.id}
                                    onQuickProgress={handleQuickProgress}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <ProfessionalBagPrintModal
                open={showPrint}
                schoolName={schoolName}
                items={items}
                stats={stats}
                sectionLabel={activeSectionLabel}
                onClose={() => setShowPrint(false)}
            />
        </div>
    );
}
