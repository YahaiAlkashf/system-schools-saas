import { Head, Link } from '@inertiajs/react';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline';

export default function SubscriptionExpired({ school = {}, counts = {} }) {
  const totalDays = Number(school.grace_days_total || 42);
  const remaining = Math.max(0, Number(school.grace_days_remaining || 0));
  const elapsedPct = Math.min(100, Math.max(0, Math.round(((totalDays - remaining) / totalDays) * 100)));

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F7F9FB] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4] flex flex-col justify-center items-center p-4 sm:p-6"
    >
      <Head title="انتهاء الاشتراك وفترة سحب البيانات" />

      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
        {/* Top Banner */}
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 p-6 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <ShieldExclamationIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
              انتهى اشتراك مدرسة «{school.name}»
            </h1>
            <p className="text-xs text-[#5A6577] dark:text-[#CBD5E1] leading-relaxed">
              تم إيقاف حسابات جميع منسوبي المدرسة والطلاب مؤقتاً حتى يتم التجديد. بصفتك <strong>مدير المدرسة</strong>، لديك مهلة <strong>{totalDays} يوماً</strong> لسحب وتحميل جميع بيانات المدرسة أو تجديد الاشتراك واستعادة جميع الحسابات فوراً.
            </p>
          </div>
        </div>

        {/* Countdown Section */}
        <div className="p-6 space-y-6">
          <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/20 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200 font-extrabold text-sm">
                <ClockIcon className="w-5 h-5" />
                <span>العد التنازلي لفترة سحب البيانات</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold tabular-nums">
                متبقي {remaining} {remaining === 1 ? 'يوم' : 'يوماً'} من أصل {totalDays}
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-rose-200/70 dark:bg-rose-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-600 transition-all"
                style={{ width: `${elapsedPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-rose-800 dark:text-rose-300">
              <span>تاريخ انتهاء الاشتراك: <strong className="font-mono">{school.expired_at || '—'}</strong></span>
              <span>موعد الحذف النهائي التلقائي: <strong className="font-mono">{school.grace_ends_at || '—'}</strong></span>
            </div>
          </div>

          {/* Saved Data Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
            {[
              { label: 'الطلاب', val: counts.students ?? 0 },
              { label: 'المنسوبون', val: counts.staff ?? 0 },
              { label: 'النماذج', val: counts.forms ?? 0 },
              { label: 'الاجتماعات', val: counts.meetings ?? 0 },
              { label: 'التدريبات', val: counts.trainings ?? 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A] p-3"
              >
                <div className="text-lg font-black tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">
                  {item.val}
                </div>
                <div className="text-[11px] font-semibold text-[#5A6577]">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Warning Note */}
          <div className="rounded-lg bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] p-3.5 text-xs text-[#4A5568] dark:text-[#CBD5E1] flex items-start gap-2">
            <ExclamationTriangleIcon className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              بعد انتهاء مهلة الـ {totalDays} يوماً دون تجديد، سيتم حذف جميع بيانات وملفات المدرسة تلقائياً وبشكل نهائي من الخادم وفق سياسة حفظ البيانات.
            </span>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <a
              href="/principal/subscription-expired/export"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-[#1B5E4B] bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-xs font-extrabold transition"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              <span>سحب وتحميل جميع بيانات المدرسة (ZIP)</span>
            </a>

            <Link
              href="/subscribe"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-extrabold transition"
            >
              <ArrowPathIcon className="w-5 h-5" />
              <span>تجديد الاشتراك الآن واستعادة الحسابات</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-xs text-[#5A6577]">
            <Link href="/" className="hover:underline font-semibold">
              الصفحة الرئيسية
            </Link>
            <Link
              href="/logout"
              method="post"
              as="button"
              className="text-rose-600 hover:underline font-bold cursor-pointer"
            >
              تسجيل الخروج
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
