import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';
import ExamControlHeader from './ExamControlHeader';
import ExamFormsCatalogTab from './ExamFormsCatalogTab';
import QuickControlModeTab from './QuickControlModeTab';
import UnifiedMetaTab from './UnifiedMetaTab';
import ConsistencyAuditorTab from './ConsistencyAuditorTab';
import ExamRecordModal from './ExamRecordModal';

export default function ExamControlWorkspace({ school, enums }) {
    const [activeTab, setActiveTab] = useState('catalog');
    const [privacyMode, setPrivacyMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState('');
    const [activeFormItem, setActiveFormItem] = useState(null);

    const [payload, setPayload] = useState({
        summary: {},
        sections: [],
        forms: [],
        settings: {},
        records_by_code: {},
        records: [],
        audit: { score_pct: 100, issues: [] },
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/exam-control/data');
            setPayload(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const notify = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3500);
    };

    const handleSaveMeta = async (body) => {
        const { data } = await axios.post('/principal/exam-control/meta', body);
        notify(data.message);
        await fetchData();
    };

    const handleImportRoster = async (body) => {
        const { data } = await axios.post('/principal/exam-control/import', body);
        notify(data.message);
        await fetchData();
    };

    const handleSaveRecord = async (body) => {
        const { data } = await axios.post('/principal/exam-control/records', body);
        notify(data.message);
        await fetchData();
    };

    const handleJumpToCode = (code) => {
        const found = (payload.forms || []).find((f) => f.code === code);
        if (found) {
            setActiveFormItem(found);
        }
    };

    const handlePrintAuditBundle = () => {
        const win = window.open('', '_blank', 'width=920,height=740');
        if (!win) return;
        const rowsHtml = (payload.records || [])
            .map(
                (r, i) => `<tr>
                    <td>${i + 1}</td>
                    <td>${r.record_code}</td>
                    <td>${r.record_title}</td>
                    <td>${r.record_date}</td>
                    <td>${r.status === 'approved' ? 'معتمد' : 'مسودة'}</td>
                </tr>`
            )
            .join('');
        win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" /><title>حزمة إغلاق دورة الاختبارات — ${school?.name}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Cairo', 'Tajawal', Arial, sans-serif; color: #111827; font-size: 12px; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #1B5E4B; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { color: #1B5E4B; font-size: 16px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border: 1px solid #9CA3AF; padding: 6px; text-align: right; }
  th { background: #1B5E4B; color: #fff; font-size: 11px; }
  .sigs { display: flex; justify-content: space-between; margin-top: 28px; }
  .sig { width: 42%; text-align: center; border-top: 1px dashed #6B7280; padding-top: 8px; }
</style></head><body>
  <div class="head">
    <div><strong>المملكة العربية السعودية — وزارة التعليم</strong><br/>${school?.directorate || 'إدارة التعليم'}<br/>${school?.name || ''}</div>
    <div style="text-align:left"><strong>حزمة إغلاق دورة الاختبارات (Audit Bundle)</strong><br/>العام: ${payload.settings?.academic_year || '1448هـ'}<br/>نسبة الاتساق: ${payload.audit?.score_pct ?? 100}%</div>
  </div>
  <h1>فهرس النماذج المنجزة والمعتمدة في دورة الاختبارات</h1>
  <p>إجمالي الطلاب: <strong>${payload.settings?.total_students ?? 0}</strong> | القاعات: <strong>${payload.settings?.total_halls ?? 0}</strong> | رئيس اللجنة: <strong>${payload.settings?.committee_chair || '—'}</strong> | رئيس الكنترول: <strong>${payload.settings?.control_head || '—'}</strong></p>
  <table><thead><tr><th>م</th><th>الرمز</th><th>اسم النموذج</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>${rowsHtml || '<tr><td colspan="5">لا توجد نماذج محفوظة بعد</td></tr>'}</tbody></table>
  <div class="sigs">
    <div class="sig"><strong>رئيس الكنترول</strong><br/>${payload.settings?.control_head || '...................'}</div>
    <div class="sig"><strong>اعتماد رئيس اللجنة (مدير المدرسة)</strong><br/>${payload.settings?.committee_chair || school?.principal_name || '...................'}</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body></html>`);
        win.document.close();
    };

    return (
        <div dir="rtl" className="space-y-5">
            <ExamControlHeader
                schoolName={school?.name || ''}
                summary={payload.summary || {}}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                privacyMode={privacyMode}
                onTogglePrivacy={() => setPrivacyMode((v) => !v)}
                onPrintAuditBundle={handlePrintAuditBundle}
            />

            {toast && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    <span>{toast}</span>
                    <button type="button" onClick={() => setToast('')}>
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                </div>
            )}

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
                    جاري تحميل مركز الاختبارات والكنترول (110 نموذجاً)...
                </div>
            ) : (
                <>
                    {activeTab === 'catalog' && (
                        <ExamFormsCatalogTab
                            sections={payload.sections || []}
                            forms={payload.forms || []}
                            recordsByCode={payload.records_by_code || {}}
                            privacyMode={privacyMode}
                            onOpenForm={setActiveFormItem}
                        />
                    )}
                    {activeTab === 'quick' && (
                        <QuickControlModeTab
                            settings={payload.settings || {}}
                            onSaveQuickControl={handleSaveRecord}
                        />
                    )}
                    {activeTab === 'meta' && (
                        <UnifiedMetaTab
                            settings={payload.settings || {}}
                            terms={enums?.terms || []}
                            importSources={enums?.importSources || []}
                            onSaveMeta={handleSaveMeta}
                            onImportRoster={handleImportRoster}
                        />
                    )}
                    {activeTab === 'auditor' && (
                        <ConsistencyAuditorTab
                            audit={payload.audit}
                            onJumpToCode={handleJumpToCode}
                        />
                    )}
                </>
            )}

            <ExamRecordModal
                open={!!activeFormItem}
                item={activeFormItem}
                existingRecord={activeFormItem ? payload.records_by_code?.[activeFormItem.code] : null}
                settings={payload.settings}
                school={school}
                statuses={enums?.statuses || []}
                onClose={() => setActiveFormItem(null)}
                onSave={handleSaveRecord}
            />
        </div>
    );
}
