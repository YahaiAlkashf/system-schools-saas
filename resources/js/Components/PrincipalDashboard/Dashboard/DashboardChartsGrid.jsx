import { useState } from 'react';
import { Link } from '@inertiajs/react';

function DonutStaffChart({ slices, total }) {
  const [hovered, setHovered] = useState(null);
  const radius = 56;
  const stroke = 16;
  const circumference = 2 * Math.PI * radius;

  let acc = 0;
  const segments = slices.map((s) => {
    const pct = total > 0 ? (s.value / total) * 100 : 0;
    const dash = total > 0 ? (s.value / total) * circumference : 0;
    const seg = { ...s, pct, dash, offset: acc };
    acc += dash;
    return seg;
  });

  const active = hovered !== null ? segments[hovered] : null;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">توزيع الكادر المدرسي</h3>
          <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] mt-0.5">
            مرّر المؤشر على أي فئة لعرض النسبة
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#252A30] text-[11px] font-bold tabular-nums text-[#334155] dark:text-[#CBD5E1]">
          {total} منسوب
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 150 150" className="w-full h-full -rotate-90" role="img" aria-label="توزيع الكادر المدرسي">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke}
              className="text-[#F1F5F9] dark:text-[#252A30]"
            />
            {segments.map((s, idx) => (
              <circle
                key={s.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth={hovered === idx ? stroke + 3 : stroke}
                strokeDasharray={`${s.dash} ${circumference}`}
                strokeDashoffset={-s.offset}
                strokeLinecap="butt"
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer transition-all duration-300"
                style={{ opacity: hovered === null || hovered === idx ? 1 : 0.35 }}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            <span className="text-2xl font-extrabold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
              {active ? active.value : total}
            </span>
            <span className="text-[10.5px] font-medium text-[#64748B] dark:text-[#9AA3AF] truncate max-w-[96px]">
              {active ? `${Math.round(active.pct)}%` : 'إجمالي الكادر'}
            </span>
          </div>
        </div>

        <div className="w-full space-y-2 flex-1">
          {segments.map((s, idx) => (
            <div
              key={s.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                hovered === idx
                  ? 'bg-[#F4F7F5] dark:bg-[#252B31]'
                  : 'hover:bg-[#F8FAFC] dark:hover:bg-[#22272D]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="truncate font-medium text-[#334155] dark:text-[#CBD5E1]">{s.label}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-[11px] text-[#64748B] dark:text-[#9AA3AF]">{Math.round(s.pct)}%</span>
                <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4] min-w-[20px] text-left">{s.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GradeColumnChart({ gradeBars, totalStudents }) {
  const [hovered, setHovered] = useState(null);
  const maxGrade = Math.max(1, ...gradeBars.map((g) => g.count || 0));
  const active = hovered !== null ? gradeBars[hovered] : null;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">توزيع الطلاب حسب الصفوف</h3>
          <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] mt-0.5">
            {active
              ? `${active.label}: ${active.count} طالب (${totalStudents > 0 ? Math.round((active.count / totalStudents) * 100) : 0}% من المدرسة)`
              : 'مقارنة أعداد الطلاب في أبرز الصفوف الدراسية'}
          </p>
        </div>
        <Link
          href="/principal/staff/students"
          className="text-[11.5px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline shrink-0"
        >
          دليل الطلاب
        </Link>
      </div>

      {gradeBars.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#64748B] dark:text-[#9AA3AF] bg-[#F8FAFC] dark:bg-[#14171A] rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#2B3036]">
          لا توجد بيانات طلاب مسجلة بعد لعرض الرسم البياني.
        </div>
      ) : (
        <div className="relative pt-6">
          {/* Subtle horizontal reference lines */}
          <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none">
            {[0, 1, 2, 3].map((line) => (
              <div key={line} className="border-t border-dashed border-[#E6E9EF] dark:border-[#2B3036]" />
            ))}
          </div>

          <div
            className="relative flex items-end justify-around gap-3 h-44"
            onMouseLeave={() => setHovered(null)}
          >
            {gradeBars.map((g, idx) => {
              const hPct = Math.max(10, Math.round(((g.count || 0) / maxGrade) * 100));
              const isHi = hovered === idx;
              return (
                <div
                  key={g.label}
                  onMouseEnter={() => setHovered(idx)}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end min-w-0 cursor-pointer group"
                >
                  <span
                    className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md transition-all ${
                      isHi
                        ? 'bg-[#1B5E4B] text-white -translate-y-0.5'
                        : 'text-[#1B5E4B] dark:text-[#7AC7AE]'
                    }`}
                  >
                    {g.count}
                  </span>

                  <div className="w-full max-w-[38px] h-32 flex items-end">
                    <div
                      className="w-full rounded-t-xl transition-all duration-300"
                      style={{
                        height: `${hPct}%`,
                        background: isHi
                          ? 'linear-gradient(to top, #1B5E4B, #2D8A6E)'
                          : 'linear-gradient(to top, rgba(27,94,75,0.75), rgba(27,94,75,0.95))',
                        opacity: hovered === null || isHi ? 1 : 0.45,
                      }}
                    />
                  </div>

                  <span
                    className={`text-[11px] truncate max-w-full transition-colors ${
                      isHi
                        ? 'font-bold text-[#1A202C] dark:text-[#ECEFF4]'
                        : 'text-[#64748B] dark:text-[#9AA3AF]'
                    }`}
                    title={g.label}
                  >
                    {g.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function VisitsComparisonCard({ principalCount, vpCount }) {
  const total = principalCount + vpCount;
  const principalPct = total > 0 ? Math.round((principalCount / total) * 100) : 0;
  const vpPct = total > 0 ? 100 - principalPct : 0;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">الزيارات الصفية</h3>
          <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] mt-0.5">
            توزيع الزيارات بين المدير والوكيل
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold tabular-nums">
          {total} زيارة
        </span>
      </div>

      {/* Stacked proportion bar */}
      <div className="space-y-2">
        <div className="h-3 w-full rounded-full bg-[#F1F5F9] dark:bg-[#252A30] overflow-hidden flex gap-0.5">
          {total > 0 ? (
            <>
              <div
                className="h-full bg-[#1B5E4B] transition-all duration-500 rounded-r-full"
                style={{ width: `${principalPct}%` }}
                title={`المدير: ${principalCount}`}
              />
              <div
                className="h-full bg-[#1E4068] transition-all duration-500 rounded-l-full"
                style={{ width: `${vpPct}%` }}
                title={`الوكيل: ${vpCount}`}
              />
            </>
          ) : (
            <div className="w-full h-full bg-[#E2E8F0] dark:bg-[#2B3036]" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            <span className="w-2 h-2 rounded-full bg-[#1B5E4B]" />
            <span>مدير المدرسة</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-xl font-extrabold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
              {principalCount}
            </span>
            <span className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] tabular-nums">
              {principalPct}%
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            <span className="w-2 h-2 rounded-full bg-[#1E4068]" />
            <span>وكيل المدرسة</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-xl font-extrabold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
              {vpCount}
            </span>
            <span className="text-[11px] font-semibold text-[#1E4068] dark:text-[#93C5FD] tabular-nums">
              {vpPct}%
            </span>
          </div>
        </div>
      </div>

      <Link
        href="/principal/timetable"
        className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline self-start"
      >
        استعراض سجل الزيارات الصفية ←
      </Link>
    </div>
  );
}

export default function DashboardChartsGrid({ stats = {}, readinessWidget, ihsanCard }) {
  const teachers = stats.teachers_count || 0;
  const vps = stats.vice_principals_count || 0;
  const counselors = stats.counselors_count || 0;
  const admins = (stats.admin_staff_count || 0) + (stats.guards_count || 0);
  const totalStaff = teachers + vps + counselors + admins;

  const slices = [
    { label: 'المعلمون والمتخصصون', value: teachers, color: '#1B5E4B' },
    { label: 'الوكلاء', value: vps, color: '#1E4068' },
    { label: 'الموجهون الطلابيون', value: counselors, color: '#7C3AED' },
    { label: 'الإداريون والأمن', value: admins, color: '#C48324' },
  ];

  const gradeBars = stats.charts?.students_by_grade || [];
  const visitsPrincipal = stats.charts?.visits_comparison?.principal || 0;
  const visitsVp = stats.charts?.visits_comparison?.vice_principal || 0;

  return (
    <div className="space-y-5">
      {/* Primary Analytics Row: Students Bar Chart + Staff Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <GradeColumnChart gradeBars={gradeBars} totalStudents={stats.students_count || 0} />
        </div>
        <div className="lg:col-span-5">
          <DonutStaffChart slices={slices} total={totalStaff} />
        </div>
      </div>

      {/* Secondary Analytics Row: Compliance Gauge + Visits Comparison + Ihsan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {readinessWidget}
        <VisitsComparisonCard principalCount={visitsPrincipal} vpCount={visitsVp} />
        {ihsanCard}
      </div>
    </div>
  );
}
