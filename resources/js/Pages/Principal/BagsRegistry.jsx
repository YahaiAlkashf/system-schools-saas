import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';
import {
    ArrowTopRightOnSquareIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    DocumentPlusIcon,
    FolderOpenIcon,
    MagnifyingGlassIcon,
    PrinterIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

const DEFAULT_ROWS = [
    { item: '', details: '', owner: '', date: '', status: 'مكتمل' },
    { item: '', details: '', owner: '', date: '', status: 'قيد التنفيذ' },
    { item: '', details: '', owner: '', date: '', status: 'قيد التنفيذ' },
];

export default function BagsRegistry({ school }) {
    const [tab, setTab] = useState('explorer'); // explorer | archive
    const [loading, setLoading] = useState(true);
    const [sections, setSections] = useState([]);
    const [summary, setSummary] = useState({ main_bags: 14, sub_bags: 137, records: 892, saved_total: 0, approved_total: 0 });
    const [bags, setBags] = useState([]);
    const [countsByCode, setCountsByCode] = useState({});
    const [savedRecords, setSavedRecords] = useState([]);
    const savedPag = usePagination(savedRecords, 10);

    const [sectionFilter, setSectionFilter] = useState('ALL');
    const [selectedBagId, setSelectedBagId] = useState('01');
    const [search, setSearch] = useState('');
    const [openSubbags, setOpenSubbags] = useState({});
    const [toast, setToast] = useState('');

    // Editor modal state
    const [editorOpen, setEditorOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        bag_id: '',
        subbag_id: '',
        record_code: '',
        record_title: '',
        academic_year: '1448هـ',
        record_date: new Date().toISOString().slice(0, 10),
        prepared_by: school?.principal_name || '',
        approved_by: school?.principal_name || '',
        status: 'draft',
        summary: '',
        rows: DEFAULT_ROWS,
        notes: '',
    });

    const loadCatalog = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/bags-registry/catalog');
            setSections(data.sections || []);
            setSummary(data.summary || {});
            setBags(data.bags || []);
            setCountsByCode(data.counts_by_code || {});
        } finally {
            setLoading(false);
        }
    };

    const loadArchive = async () => {
        const { data } = await axios.get('/principal/bags-registry/records');
        setSavedRecords(data.records || []);
    };

    useEffect(() => {
        loadCatalog();
        loadArchive();
    }, []);

    const filteredBags = useMemo(() => {
        const q = search.trim().toLowerCase();
        return bags
            .filter((b) => sectionFilter === 'ALL' || b.section === sectionFilter)
            .map((b) => {
                if (!q) return b;
                const matchedSubs = b.subbags
                    .map((sb) => {
                        const subMatch = sb.name.toLowerCase().includes(q) || sb.id.toLowerCase().includes(q);
                        const recs = subMatch
                            ? sb.records
                            : sb.records.filter(
                                  (r) => r.title.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)
                              );
                        return recs.length > 0 ? { ...sb, records: recs } : null;
                    })
                    .filter(Boolean);
                const bagMatch = b.name.toLowerCase().includes(q) || b.default_owner.toLowerCase().includes(q);
                if (bagMatch && matchedSubs.length === 0) return b;
                return matchedSubs.length > 0 ? { ...b, subbags: matchedSubs } : null;
            })
            .filter(Boolean);
    }, [bags, sectionFilter, search]);

    const activeBag = useMemo(() => {
        if (search.trim()) return null;
        return filteredBags.find((b) => b.id === selectedBagId) || filteredBags[0] || null;
    }, [filteredBags, selectedBagId, search]);

    const openNewRecord = (bag, subbag, rec) => {
        setEditingId(null);
        setForm({
            bag_id: bag.id,
            subbag_id: subbag.id,
            record_code: rec.code,
            record_title: rec.title,
            academic_year: '1448هـ',
            record_date: new Date().toISOString().slice(0, 10),
            prepared_by: school?.principal_name || '',
            approved_by: school?.principal_name || '',
            status: 'draft',
            summary: `توثيق ${rec.title} ضمن ${subbag.name} (${bag.name})`,
            rows: DEFAULT_ROWS.map((r) => ({ ...r })),
            notes: '',
        });
        setEditorOpen(true);
    };

    const openExistingRecord = (rec) => {
        setEditingId(rec.id);
        setForm({
            bag_id: rec.bag_id,
            subbag_id: rec.subbag_id,
            record_code: rec.record_code,
            record_title: rec.record_title,
            academic_year: rec.academic_year || '1448هـ',
            record_date: rec.record_date || new Date().toISOString().slice(0, 10),
            prepared_by: rec.prepared_by || '',
            approved_by: rec.approved_by || '',
            status: rec.status || 'draft',
            summary: rec.summary || '',
            rows: rec.rows?.length ? rec.rows : DEFAULT_ROWS.map((r) => ({ ...r })),
            notes: rec.notes || '',
        });
        setEditorOpen(true);
    };

    const handleSave = async (statusOverride) => {
        setSaving(true);
        try {
            const payload = { ...form, status: statusOverride || form.status };
            if (editingId) {
                const { data } = await axios.put(`/principal/bags-registry/records/${editingId}`, payload);
                setToast(data.message);
            } else {
                const { data } = await axios.post('/principal/bags-registry/records', payload);
                setEditingId(data.record.id);
                setToast(data.message);
            }
            setForm((prev) => ({ ...prev, status: payload.status }));
            await Promise.all([loadCatalog(), loadArchive()]);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('هل تريد حذف هذا السجل من أرشيف المدرسة؟')) return;
        const { data } = await axios.delete(`/principal/bags-registry/records/${id}`);
        setToast(data.message);
        await Promise.all([loadCatalog(), loadArchive()]);
    };

    const updateRow = (idx, key, val) => {
        setForm((prev) => ({
            ...prev,
            rows: prev.rows.map((r, i) => (i === idx ? { ...r, [key]: val } : r)),
        }));
    };

    const addRow = () => {
        setForm((prev) => ({
            ...prev,
            rows: [...prev.rows, { item: '', details: '', owner: '', date: '', status: 'قيد التنفيذ' }],
        }));
    };

    const removeRow = (idx) => {
        setForm((prev) => ({
            ...prev,
            rows: prev.rows.filter((_, i) => i !== idx),
        }));
    };

    const handlePrintA4 = () => {
        const win = window.open('', '_blank', 'width=900,height=700');
        if (!win) return;
        const rowsHtml = (form.rows || [])
            .map(
                (r, i) => `
                <tr>
                    <td style="text-align:center">${i + 1}</td>
                    <td>${r.item || ''}</td>
                    <td>${r.details || ''}</td>
                    <td>${r.owner || ''}</td>
                    <td>${r.date || ''}</td>
                    <td>${r.status || ''}</td>
                </tr>`
            )
            .join('');
        win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>${form.record_code} — ${form.record_title}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Cairo', 'Tajawal', Arial, sans-serif; color: #111827; font-size: 12px; line-height: 1.6; }
  .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1B5E4B; padding-bottom: 10px; margin-bottom: 14px; }
  .title-box { text-align: center; background: #EEF5F2; border: 1px solid #1B5E4B; border-radius: 8px; padding: 10px; margin-bottom: 14px; }
  .title-box h1 { margin: 0; font-size: 16px; color: #1B5E4B; }
  .meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
  .meta div { border: 1px solid #D1D5DB; padding: 6px 8px; border-radius: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border: 1px solid #9CA3AF; padding: 6px 8px; text-align: right; }
  th { background: #1B5E4B; color: #fff; font-size: 11px; }
  .sigs { display: flex; justify-content: space-between; margin-top: 28px; }
  .sig-box { text-align: center; width: 42%; border-top: 1px dashed #6B7280; padding-top: 8px; }
</style>
</head>
<body>
  <div class="header">
    <div><strong>المملكة العربية السعودية</strong><br/>وزارة التعليم<br/>${school?.directorate || 'إدارة التعليم'}<br/>${school?.name || ''}</div>
    <div style="text-align:left"><strong>الرمز التنظيمي:</strong> ${form.record_code}<br/><strong>العام الدراسي:</strong> ${form.academic_year}<br/><strong>التاريخ:</strong> ${form.record_date}<br/><strong>الحالة:</strong> ${form.status === 'approved' ? 'معتمد رسمياً' : 'مسودة'}</div>
  </div>
  <div class="title-box">
    <h1>${form.record_title}</h1>
    <div>رقم الحقيبة: ${form.bag_id} | الحقيبة الفرعية: ${form.subbag_id}</div>
  </div>
  ${form.summary ? `<p><strong>ملخص السجل:</strong> ${form.summary}</p>` : ''}
  <table>
    <thead>
      <tr>
        <th style="width:6%">م</th>
        <th style="width:22%">البند / الموضوع</th>
        <th style="width:32%">التفاصيل والإجراء</th>
        <th style="width:16%">المسؤول</th>
        <th style="width:12%">التاريخ</th>
        <th style="width:12%">الحالة</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  ${form.notes ? `<p style="margin-top:12px"><strong>ملاحظات وتوصيات:</strong> ${form.notes}</p>` : ''}
  <div class="sigs">
    <div class="sig-box"><strong>معدّ السجل</strong><br/>${form.prepared_by || '...................'}<br/>التوقيع: ...................</div>
    <div class="sig-box"><strong>اعتماد مدير المدرسة</strong><br/>${form.approved_by || school?.principal_name || '...................'}<br/>الختم والتوقيع: ...................</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
        win.document.close();
    };

    const renderBagContent = (bag) => (
        <div key={bag.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#2B3036]">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-[#1B5E4B] px-2.5 py-1 text-xs font-bold text-white">
                            {bag.id}
                        </span>
                        <h2 className="text-base font-bold text-slate-800 dark:text-white">{bag.name}</h2>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        المسؤول: <strong className="text-slate-700 dark:text-slate-200">{bag.default_owner}</strong> • المرجع: {bag.default_ref} • ({bag.subbags_count} حقائب فرعية / {bag.records_count} سجلاً)
                    </p>
                </div>

                {bag.specialized_route && (
                    <Link
                        href={bag.specialized_route}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B5E4B] px-3 py-1.5 text-xs font-bold text-[#1B5E4B] hover:bg-[#EEF5F2] dark:border-[#7AC7AE] dark:text-[#7AC7AE]"
                    >
                        <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                        فتح المنظومة المتخصصة
                    </Link>
                )}
            </div>

            <div className="mt-4 space-y-2.5">
                {bag.subbags.map((sb) => {
                    const isOpen = !!search.trim() || openSubbags[sb.id] !== false;
                    return (
                        <div key={sb.id} className="overflow-hidden rounded-xl border border-slate-200 dark:border-[#2B3036]">
                            <button
                                type="button"
                                onClick={() => setOpenSubbags((prev) => ({ ...prev, [sb.id]: !isOpen }))}
                                className="flex w-full items-center justify-between bg-slate-50 px-4 py-2.5 text-right hover:bg-slate-100 dark:bg-[#252A30] dark:hover:bg-[#2B3138]"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                        {sb.id}
                                    </span>
                                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{sb.name}</span>
                                    <span className="text-[11px] text-slate-500">({sb.records.length} سجلات)</span>
                                </div>
                                <ChevronDownIcon
                                    className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {isOpen && (
                                <div className="divide-y divide-slate-100 bg-white dark:divide-[#2B3036] dark:bg-[#1E2328]">
                                    {sb.records.map((rec) => {
                                        const savedCount = countsByCode[rec.code] || 0;
                                        return (
                                            <div
                                                key={rec.code}
                                                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 hover:bg-slate-50/70 dark:hover:bg-[#252A30]/50"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                                                        {rec.code}
                                                    </span>
                                                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                                        {rec.title}
                                                    </span>
                                                    {savedCount > 0 && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                            <CheckCircleIcon className="h-3 w-3" />
                                                            منجز ({savedCount})
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => openNewRecord(bag, sb, rec)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B] hover:bg-[#1B5E4B] hover:text-white dark:bg-[#1F332C] dark:text-[#7AC7AE]"
                                                >
                                                    <DocumentPlusIcon className="h-3.5 w-3.5" />
                                                    إنشاء سجل A4
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );

    return (
        <PrincipalLayout>
            <Head title="السجل الشامل للحقائب المدرسية (14 حقيبة / 892 سجلاً)" />

            <div dir="rtl" className="space-y-5">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                            <FolderOpenIcon className="h-6 w-6 text-emerald-200" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">السجل الشامل للحقائب المدرسية (هيكل وزارة التعليم)</h1>
                            <p className="text-xs text-emerald-100">
                                {school?.name} — 14 حقيبة أساسية • 137 حقيبة فرعية • 892 سجلاً قابلاً للتعبئة والحفظ والطباعة A4
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setTab('explorer')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                tab === 'explorer' ? 'bg-white text-[#1B5E4B]' : 'bg-white/15 text-white hover:bg-white/25'
                            }`}
                        >
                            مستكشف الـ 892 سجلاً
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('archive')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                tab === 'archive' ? 'bg-white text-[#1B5E4B]' : 'bg-white/15 text-white hover:bg-white/25'
                            }`}
                        >
                            أرشيف مدرستك ({summary.saved_total || 0})
                        </button>
                    </div>
                </div>

                {toast && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                        <span>{toast}</span>
                        <button type="button" onClick={() => setToast('')} className="text-emerald-700">
                            <XMarkIcon className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* KPI Stats */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <div className="text-[11px] text-slate-500">الحقائب الأساسية</div>
                        <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{summary.main_bags}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <div className="text-[11px] text-slate-500">الحقائب الفرعية</div>
                        <div className="mt-1 text-2xl font-bold text-indigo-600">{summary.sub_bags}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <div className="text-[11px] text-slate-500">إجمالي السجلات الرسمية</div>
                        <div className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">{summary.records}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <div className="text-[11px] text-slate-500">المنجز بمدرستك (معتمد)</div>
                        <div className="mt-1 text-2xl font-bold text-emerald-600">
                            {summary.saved_total || 0}{' '}
                            <span className="text-xs font-normal text-slate-400">({summary.approved_total || 0})</span>
                        </div>
                    </div>
                </div>

                {tab === 'explorer' ? (
                    <div className="space-y-4">
                        {/* Search & Section Filters */}
                        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                            <div className="relative min-w-[240px] flex-1">
                                <MagnifyingGlassIcon className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ابحث باسم السجل أو الرمز (مثل 08-01 أو خطة الإخلاء أو الغياب)..."
                                    className="w-full rounded-xl border border-slate-200 py-2 pe-3 ps-9 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setSectionFilter('ALL')}
                                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                                        sectionFilter === 'ALL'
                                            ? 'bg-[#1B5E4B] text-white'
                                            : 'bg-slate-100 text-slate-600 dark:bg-[#252A30] dark:text-slate-300'
                                    }`}
                                >
                                    الكل (14)
                                </button>
                                {sections.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => setSectionFilter(s.id)}
                                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                                            sectionFilter === s.id
                                                ? 'bg-[#1B5E4B] text-white'
                                                : 'bg-slate-100 text-slate-600 dark:bg-[#252A30] dark:text-slate-300'
                                        }`}
                                    >
                                        {s.id}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
                                جاري تحميل فهرس الـ 892 سجلاً...
                            </div>
                        ) : search.trim() ? (
                            <div className="space-y-4">
                                {filteredBags.length === 0 ? (
                                    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
                                        لا توجد سجلات مطابقة لبحثك «{search}»
                                    </div>
                                ) : (
                                    filteredBags.map((bag) => renderBagContent(bag))
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                                {/* 14 Bags Picker */}
                                <div className="space-y-1.5 lg:col-span-4">
                                    {filteredBags.map((b) => {
                                        const active = activeBag?.id === b.id;
                                        return (
                                            <button
                                                key={b.id}
                                                type="button"
                                                onClick={() => setSelectedBagId(b.id)}
                                                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition ${
                                                    active
                                                        ? 'border-[#1B5E4B] bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]'
                                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2B3036] dark:bg-[#1E2328] dark:text-slate-200'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="rounded bg-[#1B5E4B]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                                                        {b.id}
                                                    </span>
                                                    <span className="truncate text-xs font-bold">{b.name}</span>
                                                </div>
                                                <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                                                    {b.records_count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Active Bag Details */}
                                <div className="lg:col-span-8">
                                    {activeBag && renderBagContent(activeBag)}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Saved Archive Tab */
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        {savedRecords.length === 0 ? (
                            <div className="py-10 text-center text-xs text-slate-400">
                                لم يتم حفظ أي سجلات من المستكشف بعد. اختر أي سجل من الـ 892 واضغط «إنشاء سجل A4».
                            </div>
                        ) : (
                            <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-right text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                            <th className="py-2.5">الرمز</th>
                                            <th className="py-2.5">عنوان السجل</th>
                                            <th className="py-2.5">التاريخ</th>
                                            <th className="py-2.5">الحالة</th>
                                            <th className="py-2.5 text-left">إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                        {savedPag.paginatedItems.map((r) => (
                                            <tr key={r.id}>
                                                <td className="py-2.5 font-mono text-[11px] text-slate-500">{r.record_code}</td>
                                                <td className="py-2.5 font-bold text-slate-800 dark:text-white">{r.record_title}</td>
                                                <td className="py-2.5 text-slate-500">{r.record_date}</td>
                                                <td className="py-2.5">
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                            r.status === 'approved'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}
                                                    >
                                                        {r.status === 'approved' ? 'معتمد' : 'مسودة'}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 text-left">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openExistingRecord(r)}
                                                            className="rounded-lg bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B]"
                                                        >
                                                            فتح / طباعة
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(r.id)}
                                                            className="rounded-lg bg-rose-50 p-1 text-rose-600 hover:bg-rose-100"
                                                        >
                                                            <TrashIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <TablePagination
                                page={savedPag.page}
                                totalPages={savedPag.totalPages}
                                totalItems={savedPag.totalItems}
                                perPage={savedPag.perPage}
                                onPageChange={savedPag.setPage}
                                className="mt-3 rounded-xl border border-slate-200 dark:border-[#2B3036]"
                            />
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Unified A4 Record Editor Modal */}
            {editorOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        dir="rtl"
                        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#1E2328]"
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#2B3036]">
                            <div>
                                <span className="rounded bg-[#EEF5F2] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1B5E4B]">
                                    {form.record_code}
                                </span>
                                <h2 className="mt-1 text-base font-bold text-slate-800 dark:text-white">
                                    {form.record_title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditorOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">العام الدراسي</label>
                                <input
                                    type="text"
                                    value={form.academic_year}
                                    onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">تاريخ السجل</label>
                                <input
                                    type="date"
                                    value={form.record_date}
                                    onChange={(e) => setForm({ ...form, record_date: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">معدّ السجل</label>
                                <input
                                    type="text"
                                    value={form.prepared_by}
                                    onChange={(e) => setForm({ ...form, prepared_by: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                            </div>
                        </div>

                        <div className="mt-3">
                            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">ملخص السجل</label>
                            <textarea
                                rows={2}
                                value={form.summary}
                                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                            />
                        </div>

                        <div className="mt-4">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">بنود وجدول السجل</span>
                                <button
                                    type="button"
                                    onClick={addRow}
                                    className="rounded-lg bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B]"
                                >
                                    + إضافة صف
                                </button>
                            </div>
                            <div className="space-y-2">
                                {form.rows.map((row, idx) => (
                                    <div key={idx} className="grid grid-cols-12 gap-2">
                                        <input
                                            type="text"
                                            placeholder="البند / الموضوع"
                                            value={row.item}
                                            onChange={(e) => updateRow(idx, 'item', e.target.value)}
                                            className="col-span-3 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                        />
                                        <input
                                            type="text"
                                            placeholder="التفاصيل والإجراء"
                                            value={row.details}
                                            onChange={(e) => updateRow(idx, 'details', e.target.value)}
                                            className="col-span-4 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                        />
                                        <input
                                            type="text"
                                            placeholder="المسؤول"
                                            value={row.owner}
                                            onChange={(e) => updateRow(idx, 'owner', e.target.value)}
                                            className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                        />
                                        <input
                                            type="text"
                                            placeholder="الحالة"
                                            value={row.status}
                                            onChange={(e) => updateRow(idx, 'status', e.target.value)}
                                            className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeRow(idx)}
                                            className="col-span-1 flex items-center justify-center rounded-lg bg-rose-50 text-rose-600"
                                        >
                                            <TrashIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-3">
                            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">ملاحظات وتوصيات</label>
                            <textarea
                                rows={2}
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                            />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-[#2B3036]">
                            <button
                                type="button"
                                onClick={handlePrintA4}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2B3036] dark:text-slate-200"
                            >
                                <PrinterIcon className="h-4 w-4" />
                                طباعة A4 رسمية
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleSave('draft')}
                                    className="rounded-xl bg-slate-200 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-300 disabled:opacity-50"
                                >
                                    حفظ كمسودة
                                </button>
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleSave('approved')}
                                    className="rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                                >
                                    {saving ? 'جاري الحفظ...' : 'اعتماد وحفظ السجل'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </PrincipalLayout>
    );
}
