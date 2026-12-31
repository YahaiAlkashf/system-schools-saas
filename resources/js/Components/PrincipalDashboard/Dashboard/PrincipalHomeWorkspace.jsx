import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import {
  AcademicCapIcon,
  ArrowPathIcon,
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  DocumentPlusIcon,
  HeartIcon,
  SunIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import { EventTypeIcon } from '../Calendar/calendarUtils';

const QUICK_LINKS = [
  {
    href: '/principal/timetable',
    title: 'الجدول المدرسي والانتظار',
    desc: 'جداول الفصول والمعلمين وتوزيع الانتظار الذكي',
    Icon: TableCellsIcon,
  },
  {
    href: '/principal/calendar',
    title: 'التقويم الدراسي',
    desc: 'الأسابيع والإجازات والمناسبات وفعاليات المدرسة',
    Icon: CalendarDaysIcon,
  },
  {
    href: '/principal/ihsan',
    title: 'منصة إحسان المدرسية',
    desc: 'حملات التكافل وبطاقات QR والإيصالات الرقمية',
    Icon: HeartIcon,
  },
  {
    href: '/principal/custom-forms',
    title: 'المسودات المخصصة',
    desc: 'تصميم وإصدار نماذج ومحاضر خاصة بمدرستك',
    Icon: DocumentPlusIcon,
  },
  {
    href: '/principal/task-assignments',
    title: 'توزيع المهام والتكاليف',
    desc: 'إصدار قرارات التكليف الرسمية للمنسوبين',
    Icon: ClipboardDocumentListIcon,
  },
  {
    href: '/principal/settings',
    title: 'إعدادات التوقيع والختم',
    desc: 'رفع ختم المدرسة وحفظ التوقيع اليدوي التلقائي',
    Icon: Cog6ToothIcon,
  },
];

export default function PrincipalHomeWorkspace() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/principal/calendar/summary', { headers: { Accept: 'application/json' } })
      .then((res) => setSummary(res.data.summary))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      {/* Smart Academic Calendar Widget */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E9EF] dark:border-[#2B3036]">
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ملخص التقويم الدراسي {summary?.academic_year ? `(${summary.academic_year})` : ''}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {summary?.region_label && (
              <span className="text-[11px] font-medium text-[#64748B] dark:text-[#9AA3AF]">
                {summary.region_label}
              </span>
            )}
            <Link
              href="/principal/calendar"
              className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
            >
              التقويم الكامل ←
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-6 text-center text-xs text-[#64748B] dark:text-[#9AA3AF]">
            جاري تحميل ملخص التقويم الدراسي...
          </div>
        ) : !summary?.is_synced ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-dashed border-[#CBD5E1] dark:border-[#3A414A]">
            <div className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">
              لم تتم مزامنة التقويم الدراسي بعد. يمكنك مزامنته بضغطة زر لعرض الأسبوع الدراسي والعد التنازلي للإجازات والاختبارات.
            </div>
            <Link
              href="/principal/calendar"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-semibold transition-colors"
            >
              <ArrowPathIcon className="w-4 h-4" />
              <span>مزامنة الآن</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#9AA3AF] font-medium">
                  <CalendarDaysIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                  <span>الوضع الدراسي الحالي</span>
                </div>
                <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1.5">
                  {summary.current_term}
                </div>
                {summary.current_week && (
                  <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1">
                    الأسبوع الدراسي ({summary.current_week})
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#9AA3AF] font-medium">
                  <SunIcon className="w-4 h-4 text-[#C48324] dark:text-[#FCD34D]" />
                  <span>أقرب إجازة قادمة</span>
                </div>
                {summary.next_holiday ? (
                  <>
                    <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1.5 truncate">
                      {summary.next_holiday.title}
                    </div>
                    <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1">
                      بعد {summary.next_holiday.days_remaining} يوم ({summary.next_holiday.start_date})
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#64748B] mt-1.5">لا توجد إجازات قادمة</div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#14171A] border border-[#E6E9EF] dark:border-[#2B3036]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#9AA3AF] font-medium">
                  <AcademicCapIcon className="w-4 h-4 text-[#1E4068] dark:text-[#93C5FD]" />
                  <span>أقرب موعد اختبارات</span>
                </div>
                {summary.next_exam ? (
                  <>
                    <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1.5 truncate">
                      {summary.next_exam.title}
                    </div>
                    <div className="text-xs font-semibold text-[#1E4068] dark:text-[#93C5FD] mt-1">
                      بعد {summary.next_exam.days_remaining} يوم ({summary.next_exam.date})
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#64748B] mt-1.5">لا توجد اختبارات قادمة</div>
                )}
              </div>
            </div>

            {summary.upcoming_events?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                  أقرب الأحداث والمناسبات القادمة
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {summary.upcoming_events.slice(0, 4).map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#E6E9EF] dark:border-[#2B3036] text-xs"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                        <EventTypeIcon type={ev.type} />
                        <span className="truncate">{ev.title}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE]">
                        {ev.days_remaining === 0 ? 'اليوم' : `بعد ${ev.days_remaining} يوم`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Shortcuts */}
      <div>
        <h2 className="text-xs font-bold text-[#64748B] dark:text-[#9AA3AF] mb-3 px-1">
          الوصول السريع
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {QUICK_LINKS.map(({ href, title, desc, Icon }) => (
            <Link
              key={href}
              href={href}
              className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#349E7E] rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-sm group flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] group-hover:text-[#1B5E4B] dark:group-hover:text-[#7AC7AE] transition-colors">
                  {title}
                </div>
                <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] leading-5 mt-0.5">
                  {desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
