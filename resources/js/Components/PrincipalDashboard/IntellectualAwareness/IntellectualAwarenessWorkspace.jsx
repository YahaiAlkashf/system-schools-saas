import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';
import AwarenessHeader from './AwarenessHeader';
import PlanWeeksTab from './PlanWeeksTab';
import ScenariosTab from './ScenariosTab';
import BulletinsTab from './BulletinsTab';
import SurveysTab from './SurveysTab';
import CrisesTab from './CrisesTab';
import ArchiveCasesTab from './ArchiveCasesTab';
import AuditAndBundleTab from './AuditAndBundleTab';

export default function IntellectualAwarenessWorkspace({ schoolName, principalName, directorate, enums }) {
    const [activeTab, setActiveTab] = useState('plan');
    const [anonymize, setAnonymize] = useState(true);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState('');
    const [payload, setPayload] = useState({
        kpis: {},
        plan_weeks: [],
        scenarios: [],
        bulletins: [],
        surveys: [],
        cases: [],
        crisis_templates: [],
        audit_logs: [],
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/intellectual-awareness/data');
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

    const handleUpdateWeek = async (weekId, body) => {
        const { data } = await axios.put(`/principal/intellectual-awareness/weeks/${weekId}`, body);
        notify(data.message);
        await fetchData();
    };

    const handleCreateScenario = async (body) => {
        const { data } = await axios.post('/principal/intellectual-awareness/scenarios', body);
        notify(data.message);
        await fetchData();
    };

    const handleDispatchBulletin = async (id, channel) => {
        const { data } = await axios.post(`/principal/intellectual-awareness/bulletins/${id}/dispatch`, { channel });
        notify(data.message);
        await fetchData();
    };

    const handleCreateSurvey = async (body) => {
        const { data } = await axios.post('/principal/intellectual-awareness/surveys', body);
        notify(data.message);
        await fetchData();
    };

    const handleCreateCase = async (body) => {
        const { data } = await axios.post('/principal/intellectual-awareness/cases', body);
        notify(data.message);
        await fetchData();
    };

    const handleUpdateCase = async (id, body) => {
        const { data } = await axios.put(`/principal/intellectual-awareness/cases/${id}`, body);
        notify(data.message);
        await fetchData();
    };

    const handleLogCrisis = async (body) => {
        const { data } = await axios.post('/principal/intellectual-awareness/crises/log', body);
        notify(data.message);
        await fetchData();
    };

    const handlePrintBundle = () => {
        const win = window.open('', '_blank', 'width=920,height=740');
        if (!win) return;
        const casesHtml = (payload.cases || [])
            .map(
                (c) => `<tr>
                    <td>${c.case_code}</td>
                    <td>${anonymize ? c.masked_name : c.student_name}</td>
                    <td>${c.grade || '—'}</td>
                    <td>${c.action_taken}</td>
                    <td>${c.status_label}</td>
                </tr>`
            )
            .join('');
        const surveysHtml = (payload.surveys || [])
            .map(
                (s) => `<tr>
                    <td>${s.month_label}</td>
                    <td>${s.target_label}</td>
                    <td>${s.responses_count}</td>
                    <td>${s.satisfaction_pct}%</td>
                </tr>`
            )
            .join('');
        win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>حزمة إنجاز حقيبة مِدراك للوعي الفكري — ${schoolName}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Cairo', 'Tajawal', Arial, sans-serif; color: #111827; font-size: 12px; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #1B5E4B; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { color: #1B5E4B; font-size: 16px; margin: 0 0 8px; }
  h2 { color: #1B5E4B; font-size: 13px; margin: 16px 0 6px; border-right: 4px solid #1B5E4B; padding-right: 8px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .kpi { border: 1px solid #D1D5DB; border-radius: 6px; padding: 8px; text-align: center; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { border: 1px solid #9CA3AF; padding: 6px; text-align: right; }
  th { background: #1B5E4B; color: #fff; font-size: 11px; }
  .sigs { display: flex; justify-content: space-between; margin-top: 28px; }
  .sig { width: 42%; text-align: center; border-top: 1px dashed #6B7280; padding-top: 8px; }
</style>
</head>
<body>
  <div class="head">
    <div><strong>المملكة العربية السعودية — وزارة التعليم</strong><br/>${directorate || 'إدارة التعليم'}<br/>${schoolName}</div>
    <div style="text-align:left"><strong>حزمة الإنجاز المجمّعة A4</strong><br/>حقيبة مِدراك للوعي الفكري (17)<br/>الخصوصية: ${anonymize ? 'إخفاء الهوية مفعّل' : 'عرض داخلي للجنة'}</div>
  </div>
  <h1>التقرير التجميعي لمنظومة الوعي الفكري</h1>
  <div class="kpis">
    <div class="kpi"><div>إنجاز الخطة</div><strong>${payload.kpis.completion_pct ?? 0}% (${payload.kpis.weeks_completed ?? 0}/36)</strong></div>
    <div class="kpi"><div>النشرات المرسلة</div><strong>${payload.kpis.bulletins_dispatched ?? 0}</strong></div>
    <div class="kpi"><div>رضا الاستبيانات</div><strong>${payload.kpis.avg_satisfaction ?? 0}%</strong></div>
    <div class="kpi"><div>سجل التدقيق</div><strong>${payload.kpis.audit_count ?? 0} حدث</strong></div>
  </div>
  <h2>أولاً: ملخص الاستبيانات الشهرية</h2>
  <table><thead><tr><th>الشهر</th><th>الفئة</th><th>المشاركون</th><th>نسبة الرضا</th></tr></thead><tbody>${surveysHtml || '<tr><td colspan="4">لا توجد استبيانات مسجلة بعد</td></tr>'}</tbody></table>
  <h2>ثانياً: أرشيف الحالات والإجراءات (${anonymize ? 'محجوب الهوية' : 'داخلي'})</h2>
  <table><thead><tr><th>الرمز</th><th>الطالب</th><th>الصف</th><th>الإجراء</th><th>الحالة</th></tr></thead><tbody>${casesHtml || '<tr><td colspan="5">لا توجد حالات مسجلة</td></tr>'}</tbody></table>
  <div class="sigs">
    <div class="sig"><strong>منسق الوعي الفكري / الموجه الطلابي</strong><br/>التوقيع: ...................</div>
    <div class="sig"><strong>مدير المدرسة</strong><br/>${principalName || '...................'}<br/>الختم والاعتماد: ...................</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
        win.document.close();
    };

    return (
        <div dir="rtl" className="space-y-5">
            <AwarenessHeader
                schoolName={schoolName}
                kpis={payload.kpis || {}}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                anonymize={anonymize}
                onToggleAnonymize={() => setAnonymize((v) => !v)}
                onPrintBundle={handlePrintBundle}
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
                    جاري تحميل منظومة الوعي الفكري...
                </div>
            ) : (
                <>
                    {activeTab === 'plan' && (
                        <PlanWeeksTab
                            weeks={payload.plan_weeks || []}
                            planStatuses={enums?.planStatuses || []}
                            axes={enums?.axes || []}
                            onUpdateWeek={handleUpdateWeek}
                        />
                    )}
                    {activeTab === 'scenarios' && (
                        <ScenariosTab
                            scenarios={payload.scenarios || []}
                            onCreateScenario={handleCreateScenario}
                        />
                    )}
                    {activeTab === 'bulletins' && (
                        <BulletinsTab
                            bulletins={payload.bulletins || []}
                            targetGroups={enums?.targetGroups || []}
                            onDispatchBulletin={handleDispatchBulletin}
                        />
                    )}
                    {activeTab === 'surveys' && (
                        <SurveysTab
                            surveys={payload.surveys || []}
                            targetGroups={enums?.targetGroups || []}
                            onCreateSurvey={handleCreateSurvey}
                        />
                    )}
                    {activeTab === 'crises' && (
                        <CrisesTab
                            templates={payload.crisis_templates || []}
                            onLogCrisis={handleLogCrisis}
                        />
                    )}
                    {activeTab === 'archive' && (
                        <ArchiveCasesTab
                            cases={payload.cases || []}
                            caseStatuses={enums?.caseStatuses || []}
                            anonymize={anonymize}
                            onCreateCase={handleCreateCase}
                            onUpdateCase={handleUpdateCase}
                        />
                    )}
                    {activeTab === 'audit' && (
                        <AuditAndBundleTab
                            auditLogs={payload.audit_logs || []}
                            onPrintBundle={handlePrintBundle}
                        />
                    )}
                </>
            )}
        </div>
    );
}
