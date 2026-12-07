import { Link, usePage } from '@inertiajs/react';
import {
  CalendarDaysIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  ExclamationTriangleIcon,
  HeartIcon,
  PencilSquareIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

const STATUS_BADGE = {
  issued: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
  pending_approval: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  returned: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  draft: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
};

export default function CounselorHomeWorkspace({
  stats,
  recentRecords = [],
  healthAlertStudents = [],
  calendarSummary = null,
}) {
  const { props } = usePage();
  const user = props.auth?.user;

  const cards = [
    {
      label: 'إجمالي طلاب المدرسة',
      value: (stats?.total_students ?? 0).toLocaleString('en-US'),
      sub: 'ملفات الطلاب المتاحة للمتابعة',
      Icon: UsersIcon,
      href: '/counselor/students',
    },
    {
      label: 'حالات صحية تحتاج رعاية',
      value: (stats?.health_alerts_count ?? 0).toLocaleString('en-US'),
      sub: 'طلاب مسجّل لهم ملاحظة صحية',
      Icon: HeartIcon,
      href: '/counselor/students',
    },
    {
      label: 'معاملات بانتظار الاعتماد',
      value: (stats?.pending_approvals ?? 0).toLocaleString('en-US'),
      sub: `${(stats?.returned_approvals ?? 0).toLocaleString('en-US')} مُعادة للتعديل`,
      Icon: ClipboardDocumentCheckIcon,
      href: '/counselor/approvals',
    },
    {
      label: 'معاملات معتمدة',
      value: (stats?.issued_records ?? 0).toLocaleString('en-US'),
      sub: 'جاهزة للطباعة بالختم الرسمي',
      Icon: CheckBadgeIcon,
      href: '/counselor/approvals',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            مرحباً بك، {user?.name || 'الموجّه الطلابي'}
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            لوحة متابعة التوجيه الطلابي والحالات الصحية والسرية لـ {user?.school?.name || 'المدرسة'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!stats?.has_signature && (
            <Link
              href="/counselor/settings"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D] text-xs font-bold"
            >
              <PencilSquareIcon className="w-4 h-4" />
              <span>سجّل توقيعك اليدوي الآن</span>
            </Link>
          )}
          <Link
            href="/counselor/students"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold"
          >
            <UsersIcon className="w-4 h-4" />
            <span>دليل الطلاب</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-xl p-4 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">{card.label}</span>
              <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                <card.Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-2 font-mono">
              {card.value}
            </div>
            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">{card.sub}</div>
          </Link>
        ))}
      </div>

      {/* Calendar Summary Strip */}
      {calendarSummary?.current_term && (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <CalendarDaysIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                {calendarSummary.current_term.label || 'التقويم الدراسي الحالي'}
              </div>
              <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                {calendarSummary.next_event
                  ? `الحدث القادم: ${calendarSummary.next_event.title} (${calendarSummary.next_event.start_date})`
                  : 'استعرض الفعاليات والأسابيع التوعوية في التقويم الدراسي'}
              </div>
            </div>
          </div>
          <Link
            href="/counselor/calendar"
            className="px-3 py-1.5 rounded-md border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C]"
          >
            فتح التقويم
          </Link>
        </div>
      )}

      {/* Two Columns: Health Alerts + Recent Records */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Health Alert Students */}
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] flex items-center gap-2">
              <ExclamationTriangleIcon className="w-4 h-4 text-[#B45309] dark:text-[#FCD34D]" />
              <span>طلاب بملاحظات صحية خاصة</span>
            </h2>
            <Link href="/counselor/students" className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline">
              عرض الكل
            </Link>
          </div>

          {healthAlertStudents.length === 0 ? (
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] py-6 text-center">
              لا توجد ملاحظات صحية مسجلة حالياً في سجل الطلاب.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {healthAlertStudents.map((st) => (
                <div key={st.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4] truncate">{st.name}</div>
                    <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                      {st.grade || '—'} {st.classroom ? `• ${st.classroom}` : ''}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[10.5px] font-bold shrink-0">
                    {st.health_status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Counselor Records */}
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">آخر النماذج والمعاملات</h2>
            <Link href="/counselor/approvals" className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline">
              معاملات الاعتماد
            </Link>
          </div>

          {recentRecords.length === 0 ? (
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] py-6 text-center">
              لم يتم إنشاء معاملات إرشادية بعد.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {recentRecords.map((rec) => (
                <div key={rec.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                      ({rec.form_code}) {rec.title}
                    </div>
                    <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                      {rec.subject_name || '—'} • {rec.updated_at}
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold shrink-0 ${STATUS_BADGE[rec.status] || STATUS_BADGE.draft}`}>
                    {rec.status_label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
