import {
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  ClipboardDocumentCheckIcon,
  DocumentTextIcon,
  ShareIcon,
  TrophyIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import QrImage from './QrImage';
import { formatSar } from './ihsanUtils';

export default function IhsanOverviewTab({ activeCampaign, board, onCopyPublicLink }) {
  const stats = board?.stats || {};

  return (
    <div className="space-y-5">
      {/* Goal Progress Card */}
      <div className="bg-[#1B5E4B] dark:bg-[#1F332C] text-white rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">{activeCampaign?.title}</h2>
            {activeCampaign?.description && (
              <p className="text-xs text-white/80 mt-0.5">{activeCampaign.description}</p>
            )}
          </div>
          <div className="text-left">
            <div className="text-2xl font-extrabold">{formatSar(stats.total_collected)}</div>
            <div className="text-[11px] text-white/80">
              من الهدف: {formatSar(stats.target_amount)}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <span>نسبة تحقيق الهدف</span>
            <span>{stats.progress_pct || 0}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[#A7F3D0] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, stats.progress_pct || 0)}%` }}
            />
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <BanknotesIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>التحصيل النقدي / التحويل</span>
          </div>
          <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            نقدي: {formatSar(stats.cash_total)}
          </div>
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            تحويل: {formatSar(stats.transfer_total)} • عيني: {formatSar(stats.in_kind_total)}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <UserGroupIcon className="w-4 h-4 text-[#1F3A5F] dark:text-[#93C5FD]" />
            <span>نسبة مشاركة الطلاب</span>
          </div>
          <div className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            {stats.participation_pct || 0}%
          </div>
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            {stats.unique_students || 0} من أصل {stats.total_students || 0} طالب
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <DocumentTextIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>الإيصالات الرقمية الصادرة</span>
          </div>
          <div className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            {stats.receipts_count || 0}
          </div>
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">موثّقة بأرقام متسلسلة</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <ShareIcon className="w-4 h-4 text-[#1F3A5F] dark:text-[#93C5FD]" />
            <span>رابط الشفافية العام (للاطلاع فقط)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onCopyPublicLink}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
            >
              <ClipboardDocumentCheckIcon className="w-4 h-4" />
              <span>نسخ الرابط</span>
            </button>
            {activeCampaign?.public_url && (
              <a
                href={activeCampaign.public_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center p-1.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD]"
                title="فتح لوحة الشفافية"
              >
                <ArrowTopRightOnSquareIcon className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Leaderboard & Public QR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2.5">
            <TrophyIcon className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ترتيب الفصول الأكثر مساهمة
            </h3>
          </div>
          {(board?.leaderboard || []).length === 0 ? (
            <p className="text-xs text-[#7A869A] py-8 text-center">
              لا توجد مساهمات مسجلة في هذه الحملة بعد.
            </p>
          ) : (
            <div className="space-y-2">
              {board.leaderboard.map((row, idx) => (
                <div
                  key={row.classroom}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#1B5E4B] text-white text-[11px] font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                        {row.classroom}
                      </div>
                      <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">
                        {row.count} مساهمة
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    {formatSar(row.total)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 flex flex-col items-center justify-center text-center space-y-3">
          <div className="text-xs font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
            رمز QR للوحة الشفافية العامة لأولياء الأمور
          </div>
          <QrImage value={activeCampaign?.public_url || ''} size={150} alt="QR لوحة الشفافية" />
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] max-w-xs">
            يمكن لأولياء الأمور مسح الرمز لمتابعة مؤشر الحملة ولوحة الشرف مباشرة دون تسجيل دخول (مع إخفاء أسماء أصحاب خيار فاعل خير).
          </p>
        </div>
      </div>
    </div>
  );
}
