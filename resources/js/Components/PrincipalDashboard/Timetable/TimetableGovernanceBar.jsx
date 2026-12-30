import { useState } from 'react';
import axios from 'axios';
import { CheckCircleIcon, ExclamationTriangleIcon, ShieldCheckIcon, UserMinusIcon } from '@heroicons/react/24/outline';

const DAYS = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الاثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
];

export default function TimetableGovernanceBar({ initialData }) {
  const steps = initialData?.approval_steps || [];
  const teachers = initialData?.teachers || [];
  const [workflow, setWorkflow] = useState(initialData?.approval_workflow || { current_step: 'draft' });
  const [auditReport, setAuditReport] = useState(initialData?.approval_workflow?.audit_summary || null);
  const [showAudit, setShowAudit] = useState(false);
  const [showAbsence, setShowAbsence] = useState(false);
  const [absentTeacherId, setAbsentTeacherId] = useState(teachers[0]?.id || '');
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [absenceResult, setAbsenceResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const currentStepValue = typeof workflow?.current_step === 'string' ? workflow.current_step : 'draft';
  const currentOrder = steps.find((s) => s.value === currentStepValue)?.order || 1;

  const runAudit = async () => {
    try {
      setBusy(true);
      const { data } = await axios.get('/principal/timetable/fairness-audit');
      setAuditReport(data);
      setShowAudit(true);
    } finally {
      setBusy(false);
    }
  };

  const advanceStep = async () => {
    try {
      setBusy(true);
      const { data } = await axios.post('/principal/timetable/approval/advance', {});
      setWorkflow(data.workflow);
      setAuditReport(data.audit);
      setMsg(data.message);
      setTimeout(() => setMsg(null), 4000);
    } finally {
      setBusy(false);
    }
  };

  const runAbsenceSim = async (e) => {
    e.preventDefault();
    if (!absentTeacherId) return;
    try {
      setBusy(true);
      const { data } = await axios.post('/principal/timetable/simulate-absence', {
        teacher_user_id: Number(absentTeacherId),
        day_of_week: Number(dayOfWeek),
      });
      setAbsenceResult(data);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            حوكمة الجدول العادل (المعايير الـ 7 • سير الاعتماد • محاكي غياب معلم)
          </h2>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            فحص الالتزام بحد 24 حصة والتعارضات قبل التعميم الرقمي، مع محاكاة فورية للانتظار عند غياب أي معلم.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={runAudit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold cursor-pointer"
          >
            <ShieldCheckIcon className="w-4 h-4" />
            <span>فحص المعايير الـ 7</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowAbsence((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer"
          >
            <UserMinusIcon className="w-4 h-4" />
            <span>محاكي غياب معلم (What-If)</span>
          </button>
          {currentOrder < 7 && (
            <button
              type="button"
              disabled={busy}
              onClick={advanceStep}
              className="px-3.5 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              الانتقال للمرحلة التالية ({currentOrder + 1}/7)
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* 7-step Approval Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
        {steps.map((s) => {
          const done = s.order < currentOrder;
          const active = s.order === currentOrder;
          return (
            <div
              key={s.value}
              className={`p-2 rounded-lg border text-[10.5px] font-semibold leading-snug ${
                active
                  ? 'border-[#1B5E4B] bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                  : done
                  ? 'border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300'
                  : 'border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] text-[#64748B]'
              }`}
            >
              {s.label}
            </div>
          );
        })}
      </div>

      {/* 7 Criteria Audit Report */}
      {showAudit && auditReport && (
        <div className="p-4 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              نتيجة فحص الالتزام والعدالة: {auditReport.passed_count} / {auditReport.total_criteria} ({auditReport.score_pct}%)
            </span>
            <button type="button" onClick={() => setShowAudit(false)} className="text-xs text-[#64748B] cursor-pointer">إغلاق</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {(auditReport.criteria || []).map((c) => (
              <div key={c.code} className="flex items-start gap-2 p-2.5 rounded-lg bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-xs">
                {c.passed ? (
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <ExclamationTriangleIcon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{c.code} — {c.title}</div>
                  <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{c.details}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Teacher Absence What-If Simulator */}
      {showAbsence && (
        <form onSubmit={runAbsenceSim} className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={absentTeacherId}
              onChange={(e) => setAbsentTeacherId(e.target.value)}
              className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] px-3 py-2 text-xs"
            >
              <option value="">اختر المعلم المفترض غيابه...</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] px-3 py-2 text-xs"
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy || !absentTeacherId}
              className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              محاكاة الغياب واقتراح بدائل الانتظار
            </button>
          </div>

          {absenceResult && (
            <div className="space-y-2 pt-2 border-t border-amber-200/70">
              <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                الحصص المتأثرة للمعلم ({absenceResult.absent_teacher?.name}): {absenceResult.affected_periods_count} حصة
              </div>
              {absenceResult.slots?.length === 0 ? (
                <div className="text-xs text-[#5A6577]">لا توجد حصص مسجلة لهذا المعلم في هذا اليوم.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {absenceResult.slots.map((slot) => (
                    <div key={`${slot.period_number}-${slot.classroom_name}`} className="p-2.5 rounded-lg bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-xs space-y-1">
                      <div className="font-bold">الحصة {slot.period_number} — {slot.classroom_name} ({slot.subject})</div>
                      <div className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                        البدائل المقترحة:{' '}
                        {slot.recommended_substitutes?.length > 0
                          ? slot.recommended_substitutes.map((s) => `${s.name} (نصاب اليوم: ${s.day_load})`).join(' • ')
                          : 'لا يوجد معلمون متاحون في هذه الحصة'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
