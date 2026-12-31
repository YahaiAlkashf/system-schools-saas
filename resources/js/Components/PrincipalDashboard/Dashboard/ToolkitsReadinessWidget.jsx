import { Link } from '@inertiajs/react';

export default function ToolkitsReadinessWidget({ readiness = {} }) {
  const enabled = readiness.enabled_toolkits ?? 17;
  const total = readiness.total_toolkits ?? 17;
  const complianceScore = Math.min(100, Math.max(0, readiness.avg_compliance_score ?? 0));
  const bagRecords = readiness.bag_records_count ?? 0;
  const indicators = readiness.etec_indicators_count ?? 0;
  const toolkitPct = total > 0 ? Math.round((enabled / total) * 100) : 100;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - complianceScore / 100);

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            جاهزية الامتثال والحقائب
          </h3>
          <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] mt-0.5">
            التقويم الذاتي (ETEC) وتفعيل الحقائب
          </p>
        </div>

        {/* Crisp Circular Gauge */}
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90" role="img" aria-label={`نسبة الامتثال ${complianceScore}%`}>
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-[#EEF5F2] dark:text-[#252A30]"
            />
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="#1B5E4B"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute text-sm font-extrabold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">
            {complianceScore}%
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[#475569] dark:text-[#CBD5E1]">الحقائب المفعّلة</span>
            <span className="font-bold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">
              {enabled} / {total} ({toolkitPct}%)
            </span>
          </div>
          <div className="h-2 bg-[#F1F5F9] dark:bg-[#252A30] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] transition-all duration-500"
              style={{ width: `${toolkitPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036]">
            <div className="text-[10.5px] text-[#64748B] dark:text-[#9AA3AF]">سجلات الحقائب</div>
            <div className="text-base font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4] mt-0.5">
              {bagRecords}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036]">
            <div className="text-[10.5px] text-[#64748B] dark:text-[#9AA3AF]">مؤشرات ETEC</div>
            <div className="text-base font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4] mt-0.5">
              {indicators}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E6E9EF] dark:border-[#2B3036]">
        <Link
          href="/principal/excellence"
          className="px-3 py-1.5 rounded-lg bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-xs font-semibold transition-colors"
        >
          لوحة الامتثال 1448هـ
        </Link>
        <Link
          href="/principal/bags-registry"
          className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#252A30] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] text-xs font-semibold transition-colors"
        >
          السجل الشامل (892)
        </Link>
      </div>
    </div>
  );
}
