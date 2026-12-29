import React, { useEffect, useState } from 'react';
import { PrinterIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';

const EMPTY_ROWS = [
    { item: '', details: '', owner: '', status: 'مكتمل' },
    { item: '', details: '', owner: '', status: 'قيد التنفيذ' },
];

export default function ExamRecordModal({ open, item, existingRecord, settings, school, statuses, onClose, onSave }) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        record_date: new Date().toISOString().slice(0, 10),
        prepared_by: settings?.control_head || school?.principal_name || '',
        status: 'draft',
        summary: '',
        rows: EMPTY_ROWS,
        present_count: '',
        absent_count: '',
        papers_count: '',
        notes: '',
    });

    useEffect(() => {
        if (!item) return;
        if (existingRecord) {
            setForm({
                record_date: existingRecord.record_date || new Date().toISOString().slice(0, 10),
                prepared_by: existingRecord.prepared_by || settings?.control_head || school?.principal_name || '',
                status: existingRecord.status || 'draft',
                summary: existingRecord.summary || '',
                rows: existingRecord.rows?.length ? existingRecord.rows : EMPTY_ROWS.map((r) => ({ ...r })),
                present_count: existingRecord.meta?.present_count ?? '',
                absent_count: existingRecord.meta?.absent_count ?? '',
                papers_count: existingRecord.meta?.papers_count ?? '',
                notes: existingRecord.notes || '',
            });
        } else {
            setForm({
                record_date: new Date().toISOString().slice(0, 10),
                prepared_by: settings?.control_head || school?.principal_name || '',
                status: 'draft',
                summary: `توثيق ${item.title} — ${settings?.term_label || ''} (${settings?.academic_year || '1448هـ'})`,
                rows: EMPTY_ROWS.map((r) => ({ ...r })),
                present_count: '',
                absent_count: '',
                papers_count: '',
                notes: '',
            });
        }
    }, [item, existingRecord, settings, school]);

    if (!open || !item) return null;

    const updateRow = (i, key, val) => {
        setForm((prev) => ({ ...prev, rows: prev.rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)) }));
    };

    const handleSubmit = async (statusOverride) => {
        setSaving(true);
        try {
            const meta = { is_sensitive: !!item.is_sensitive };
            if (form.present_count !== '') meta.present_count = Number(form.present_count);
            if (form.absent_count !== '') meta.absent_count = Number(form.absent_count);
            if (form.papers_count !== '') meta.papers_count = Number(form.papers_count);

            await onSave({
                subbag_id: item.sec,
                record_code: item.code,
                record_title: item.title,
                academic_year: settings?.academic_year || '1448هـ',
                record_date: form.record_date,
                prepared_by: form.prepared_by,
                status: statusOverride || form.status,
                summary: form.summary,
                rows: form.rows,
                meta,
                notes: form.notes,
            });
            onClose();
        } finally {
            setSaving(false);
        }
    };

    const handlePrint = () => {
        const win = window.open('', '_blank', 'width=900,height=700');
        if (!win) return;
        const rowsHtml = (form.rows || [])
            .map(
                (r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${r.item || ''}</td><td>${r.details || ''}</td><td>${r.owner || ''}</td><td>${r.status || ''}</td></tr>`
            )
            .join('');
        win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" /><title>${item.code} — ${item.title}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Cairo', 'Tajawal', Arial, sans-serif; color: #111827; font-size: 12px; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #1B5E4B; padding-bottom: 8px; margin-bottom: 12px; }
  .box { background: #EEF5F2; border: 1px solid #1B5E4B; border-radius: 6px; padding: 10px; text-align: center; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #9CA3AF; padding: 6px; text-align: right; }
  th { background: #1B5E4B; color: #fff; font-size: 11px; }
  .sigs { display: flex; justify-content: space-between; margin-top: 28px; }
  .sig { width: 42%; text-align: center; border-top: 1px dashed #6B7280; padding-top: 8px; }
</style></head><body>
  <div class="head">
    <div><strong>المملكة العربية السعودية — وزارة التعليم</strong><br/>${school?.directorate || 'إدارة التعليم'}<br/>${school?.name || ''}</div>
    <div style="text-align:left"><strong>الرمز:</strong> ${item.code}<br/><strong>العام:</strong> ${settings?.academic_year || '1448هـ'}<br/><strong>التاريخ:</strong> ${form.record_date}</div>
  </div>
  <div class="box"><strong style="font-size:15px;color:#1B5E4B">${item.title}</strong><br/>إجمالي الطلاب: ${settings?.total_students ?? 0} | القاعات: ${settings?.total_halls ?? 0} | رئيس اللجنة: ${settings?.committee_chair || '—'}</div>
  ${form.summary ? `<p><strong>ملخص:</strong> ${form.summary}</p>` : ''}
  <table><thead><tr><th>م</th><th>البند</th><th>التفاصيل</th><th>المسؤول</th><th>الحالة</th></tr></thead><tbody>${rowsHtml}</tbody></table>
  ${form.notes ? `<p style="margin-top:10px"><strong>ملاحظات:</strong> ${form.notes}</p>` : ''}
  <div class="sigs">
    <div class="sig"><strong>رئيس الكنترول / المعدّ</strong><br/>${form.prepared_by || '...................'}</div>
    <div class="sig"><strong>اعتماد رئيس اللجنة (مدير المدرسة)</strong><br/>${settings?.committee_chair || school?.principal_name || '...................'}</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body></html>`);
        win.document.close();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div dir="rtl" className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#1E2328]">
                <div className="flex items-start justify-between border-b border-slate-200 pb-3 dark:border-[#2B3036]">
                    <div>
                        <span className="rounded bg-[#EEF5F2] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1B5E4B]">
                            {item.code}
                        </span>
                        <h2 className="mt-1 text-base font-bold text-slate-800 dark:text-white">{item.title}</h2>
                    </div>
                    <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">التاريخ</label>
                        <input
                            type="date"
                            value={form.record_date}
                            onChange={(e) => setForm({ ...form, record_date: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">المعدّ / رئيس الكنترول</label>
                        <input
                            type="text"
                            value={form.prepared_by}
                            onChange={(e) => setForm({ ...form, prepared_by: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">الحالة</label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        >
                            {statuses.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-[#14171A]">
                    <div>
                        <label className="text-[10px] font-bold text-slate-500">الحاضرون (اختياري للمدقق)</label>
                        <input
                            type="number"
                            min={0}
                            value={form.present_count}
                            onChange={(e) => setForm({ ...form, present_count: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-[#2B3036] dark:bg-[#1E2328]"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500">الغائبون</label>
                        <input
                            type="number"
                            min={0}
                            value={form.absent_count}
                            onChange={(e) => setForm({ ...form, absent_count: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-[#2B3036] dark:bg-[#1E2328]"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-slate-500">أوراق الإجابة المستلمة</label>
                        <input
                            type="number"
                            min={0}
                            value={form.papers_count}
                            onChange={(e) => setForm({ ...form, papers_count: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-[#2B3036] dark:bg-[#1E2328]"
                        />
                    </div>
                </div>

                <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">بنود النموذج</span>
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, rows: [...form.rows, { item: '', details: '', owner: '', status: 'قيد التنفيذ' }] })}
                            className="rounded-lg bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B]"
                        >
                            + إضافة صف
                        </button>
                    </div>
                    <div className="space-y-2">
                        {form.rows.map((r, i) => (
                            <div key={i} className="grid grid-cols-12 gap-2">
                                <input
                                    type="text"
                                    placeholder="البند"
                                    value={r.item}
                                    onChange={(e) => updateRow(i, 'item', e.target.value)}
                                    className="col-span-3 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                                <input
                                    type="text"
                                    placeholder="التفاصيل"
                                    value={r.details}
                                    onChange={(e) => updateRow(i, 'details', e.target.value)}
                                    className="col-span-4 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                                <input
                                    type="text"
                                    placeholder="المسؤول"
                                    value={r.owner}
                                    onChange={(e) => updateRow(i, 'owner', e.target.value)}
                                    className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                                <input
                                    type="text"
                                    placeholder="الحالة"
                                    value={r.status}
                                    onChange={(e) => updateRow(i, 'status', e.target.value)}
                                    className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setForm({ ...form, rows: form.rows.filter((_, idx) => idx !== i) })}
                                    className="col-span-1 flex items-center justify-center rounded-lg bg-rose-50 text-rose-600"
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-[#2B3036]">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2B3036] dark:text-slate-200"
                    >
                        <PrinterIcon className="h-4 w-4" />
                        طباعة A4
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSubmit('draft')}
                            className="rounded-xl bg-slate-200 px-4 py-2 text-xs font-bold text-slate-800"
                        >
                            حفظ مسودة
                        </button>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSubmit('approved')}
                            className="rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                        >
                            {saving ? 'جاري الحفظ...' : 'اعتماد وحفظ النموذج'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
