import { Link } from '@inertiajs/react';

export default function ToolkitsReadinessWidget({ readiness = {} }) {
  const enabled = readiness.enabled_toolkits ?? 17;
  const total = readiness.total_toolkits ?? 17;
  const complianceScore = readiness.avg_compliance_score ?? 0;
  const bagRecords = readiness.bag_records_count ?? 0;
  const indicators = readiness.etec_indicators_count ?? 0;
  const toolkitPct = total > 0 ? Math.round((enabled / total) * 100) : 100;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          مؤشر جاهزية الحقائب والامتثال 1448هـ
        </h2>
        <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
          متابعة تفعيل الحقائب الـ 17 ومستوى التقويم الذاتي (ETEC).
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">الحقائب المفعّلة</span>
            <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{enabled} / {total} ({toolkitPct}%)</span>
          </div>
          <div className="h-2 bg-[#F1F5F9] dark:bg-[#252A30] rounded-full overflow-hidden">
            <div className="h-full bg-[#1B5E4B] dark:bg-[#2D8A6E]" style={{ width: `${toolkitPct}%` }} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">متوسط مؤشر التميز والامتثال</span>
            <span className="font-mono font-bold text-[#1E3A5F] dark:text-[#93C5FD]">{complianceScore}%</span>
          </div>
          <div className="h-2 bg-[#F1F5F9] dark:bg-[#252A30] rounded-full overflow-hidden">
            <div className="h-full bg-[#1E3A5F] dark:bg-[#3B82F6]" style={{ width: `${complianceScore}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">سجلات الحقائب المحفوظة</div>
            <div className="text-base font-bold font-mono text-[#1A202C] dark:text-[#ECEFF4]">{bagRecords}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">مؤشرات ETEC المسجلة</div>
            <div className="text-base font-bold font-mono text-[#1A202C] dark:text-[#ECEFF4]">{indicators}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
        <Link href="/principal/excellence" className="px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold">
          لوحة الامتثال 1448هـ
        </Link>
        <Link href="/principal/bags-registry" className="px-3 py-1.5 rounded-lg bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1E3A5F] dark:text-[#93C5FD] text-xs font-bold">
          السجل الشامل (892)
        </Link>
      </div>
    </div>
  );
}
