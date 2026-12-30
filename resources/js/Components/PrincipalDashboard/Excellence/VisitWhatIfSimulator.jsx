import { useEffect, useState } from 'react';
import axios from 'axios';
import { CalendarDaysIcon, PresentationChartBarIcon, PrinterIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function VisitWhatIfSimulator({ schoolName = '', domains = [] }) {
  const [visitDate, setVisitDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().slice(0, 10);
  });
  const [boosts, setBoosts] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fieldMode, setFieldMode] = useState(false);

  const runSimulation = async (nextDate = visitDate, nextBoosts = boosts) => {
    try {
      setLoading(true);
      const { data } = await axios.post('/principal/excellence/simulate-visit', {
        visit_date: nextDate,
        boosts: nextBoosts,
      });
      setResult(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 ${fieldMode ? 'ring-2 ring-[#1B5E4B]' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SparklesIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <div>
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              محاكي الزيارة الإشرافية (What-If) والعد التنازلي وحزمة A4 — 1448هـ
            </h2>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              تقدير مستوى الجاهزية قبل الزيارة، كشف فجوات الشواهد والـ SLA، وتفعيل وضع العرض الميداني للمشرف الزائر.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="flex items-center gap-1.5 text-xs">
            <CalendarDaysIcon className="w-4 h-4 text-[#5A6577]" />
            <input
              type="date"
              value={visitDate}
              onChange={(e) => {
                setVisitDate(e.target.value);
                runSimulation(e.target.value, boosts);
              }}
              className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-1.5 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => setFieldMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              fieldMode ? 'bg-[#1B5E4B] text-white' : 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
            }`}
          >
            <PresentationChartBarIcon className="w-4 h-4" />
            <span>{fieldMode ? 'إغلاق العرض الميداني' : 'وضع العرض الميداني للمشرف'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs font-bold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة حزمة الزيارة A4</span>
          </button>
        </div>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C]/60 border border-[#D1E7DD] dark:border-[#2B4A3E]">
              <div className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">العد التنازلي للزيارة</div>
              <div className="text-2xl font-extrabold font-mono text-[#1B5E4B] dark:text-[#7AC7AE] mt-0.5">
                {result.days_remaining} <span className="text-xs font-sans">يوم</span>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#EEF2F7] dark:bg-[#1E293B]/60 border border-[#CBD5E1] dark:border-[#334155]">
              <div className="text-[11px] text-[#1E3A5F] dark:text-[#93C5FD] font-semibold">الجاهزية المتوقعة (What-If)</div>
              <div className="text-2xl font-extrabold font-mono text-[#1E3A5F] dark:text-[#93C5FD] mt-0.5">
                {result.simulated_overall}% <span className="text-xs font-sans">({result.projected_band})</span>
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
              <div className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">مؤشرات بدون شواهد</div>
              <div className="text-2xl font-extrabold font-mono text-amber-800 dark:text-amber-300 mt-0.5">
                {result.missing_evidence_count}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
              <div className="text-[11px] text-rose-800 dark:text-rose-300 font-semibold">مؤشرات متأخرة (SLA)</div>
              <div className="text-2xl font-extrabold font-mono text-rose-800 dark:text-rose-300 mt-0.5">
                {result.overdue_sla_count}
              </div>
            </div>
          </div>

          {!fieldMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
              {(result.domains || []).map((d) => (
                <div key={d.domain} className="p-3 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4] truncate">{d.label}</span>
                    <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{d.simulated_score}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    step="5"
                    value={boosts[d.domain] || 0}
                    onChange={(e) => {
                      const next = { ...boosts, [d.domain]: Number(e.target.value) };
                      setBoosts(next);
                      runSimulation(visitDate, next);
                    }}
                    className="w-full accent-[#1B5E4B]"
                  />
                  <div className="flex items-center justify-between text-[10.5px] text-[#5A6577]">
                    <span>الحالي: {d.current_score}%</span>
                    <span>تحسين افتراضي: +{boosts[d.domain] || 0}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.consistency_warnings?.length > 0 && (
            <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-1">
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                تنبيهات مدقق الاتساق ({result.consistency_warnings.length}):
              </div>
              <ul className="list-disc list-inside text-[11px] text-amber-900 dark:text-amber-200 space-y-0.5">
                {result.consistency_warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {loading && <div className="text-[11px] text-[#5A6577]">جارٍ تحديث المحاكاة...</div>}
    </div>
  );
}
