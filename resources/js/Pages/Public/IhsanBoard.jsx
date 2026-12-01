import { Head } from '@inertiajs/react';
import {
  BanknotesIcon,
  CheckBadgeIcon,
  HeartIcon,
  ShieldCheckIcon,
  TrophyIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

function formatSar(val) {
  return `${Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ر.س`;
}

export default function IhsanBoard({ school, campaign, board }) {
  const stats = board?.stats || {};
  const leaderboard = board?.leaderboard || [];
  const donations = board?.donations || [];

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-[#1A202C] py-8 px-4">
      <Head title={`منصة إحسان المدرسية — ${campaign?.title || school?.name}`} />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-[#1B5E4B] text-white rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
                <ShieldCheckIcon className="w-4 h-4" />
                <span>لوحة الشفافية العامة — للاطلاع فقط</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold">{campaign?.title}</h1>
              <p className="text-xs sm:text-sm text-white/85">
                {school?.name}
                {school?.city ? ` — ${school.city}` : ''}
              </p>
              {campaign?.description && (
                <p className="text-xs text-white/75 max-w-2xl pt-1">{campaign.description}</p>
              )}
            </div>

            <div className="bg-white/10 rounded-lg p-4 text-center min-w-[170px] shrink-0">
              <div className="text-[11px] text-white/80 font-semibold">إجمالي المساهمات</div>
              <div className="text-2xl font-extrabold mt-1">{formatSar(stats.total_collected)}</div>
              <div className="text-[11px] text-white/80 mt-0.5">
                من هدف {formatSar(stats.target_amount)}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>نسبة تحقيق هدف الحملة</span>
              <span>{stats.progress_pct || 0}%</span>
            </div>
            <div className="h-3 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-[#A7F3D0] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, stats.progress_pct || 0)}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] text-[#1B5E4B] flex items-center justify-center">
              <BanknotesIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-[#5A6577] font-semibold">عدد الإيصالات الصادرة</div>
              <div className="text-lg font-extrabold text-[#1A202C]">{stats.receipts_count || 0}</div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2F7] text-[#1F3A5F] flex items-center justify-center">
              <UserGroupIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-[#5A6577] font-semibold">نسبة مشاركة الطلاب</div>
              <div className="text-lg font-extrabold text-[#1A202C]">
                {stats.participation_pct || 0}%{' '}
                <span className="text-xs font-medium text-[#5A6577]">
                  ({stats.unique_students || 0} طالب)
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E6EC] rounded-lg p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
              <CheckBadgeIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-[#5A6577] font-semibold">حالة الحملة</div>
              <div className="text-base font-extrabold text-[#1A202C]">{campaign?.status_label}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Class Leaderboard */}
          <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E6EC] pb-2.5">
              <TrophyIcon className="w-5 h-5 text-[#B45309]" />
              <h2 className="text-sm font-bold text-[#1A202C]">لوحة شرف الفصول الأكثر مساهمة</h2>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-xs text-[#7A869A] py-6 text-center">لا توجد مساهمات مسجلة بعد.</p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.classroom}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-[#F7F8FA] border border-[#E2E6EC]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#1B5E4B] text-white text-[11px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1A202C]">{row.classroom}</div>
                        <div className="text-[10.5px] text-[#5A6577]">{row.count} مساهمة</div>
                      </div>
                    </div>
                    <div className="text-xs font-extrabold text-[#1B5E4B]">{formatSar(row.total)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Public Honor Feed */}
          <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E6EC] pb-2.5">
              <HeartIcon className="w-5 h-5 text-[#1B5E4B]" />
              <h2 className="text-sm font-bold text-[#1A202C]">أحدث المساهمات الموثّقة</h2>
            </div>

            {donations.length === 0 ? (
              <p className="text-xs text-[#7A869A] py-6 text-center">لا توجد مساهمات مسجلة بعد.</p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] max-h-[380px] overflow-y-auto">
                {donations.slice(0, 30).map((d) => (
                  <div key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-[#1A202C]">{d.donor_name}</div>
                      <div className="text-[10.5px] text-[#5A6577]">
                        {d.classroom} • {d.receipt_number} • {d.donated_at}
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="font-extrabold text-[#1B5E4B]">{formatSar(d.amount)}</div>
                      <div className="text-[10px] text-[#7A869A]">{d.payment_method_label}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
