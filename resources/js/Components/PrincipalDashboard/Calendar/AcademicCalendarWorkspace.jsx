import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useMemo } from 'react';
import axios from 'axios';
import {
  AcademicCapIcon,
  ArrowPathIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  CloudArrowDownIcon,
  ExclamationCircleIcon,
  FlagIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PrinterIcon,
  SunIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import {
  CALENDAR_TYPE_TABS,
  EventTypeIcon,
  daysUntil,
  eventBadgeStyle,
  formatGregorian,
  formatHijri,
} from './calendarUtils';
import AddCalendarEventModal from './AddCalendarEventModal';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

export default function AcademicCalendarWorkspace({
  initialSummary,
  initialEvents = [],
  regions = [],
  sourceUrl,
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [events, setEvents] = useState(initialEvents);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [changingRegion, setChangingRegion] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: '',
    term: '1',
    notes: '',
  });
  const [savingEvent, setSavingEvent] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const refreshData = async () => {
    const res = await axios.get('/principal/calendar', {
      headers: { Accept: 'application/json' },
    });
    setSummary(res.data.summary);
    setEvents(res.data.events || []);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await axios.post('/principal/calendar/sync', {}, {
        headers: { Accept: 'application/json' },
      });
      await refreshData();
      showToast(res.data.message || 'تمت مزامنة التقويم الدراسي بنجاح.');
    } catch (error) {
      showToast(
        error.response?.data?.message || 'تعذر الاتصال بمنصة التقويم الدراسي الخارجية.',
        'error'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleRegionChange = async (nextRegion) => {
    setChangingRegion(true);
    try {
      const res = await axios.put('/principal/calendar/region', { region: nextRegion });
      await refreshData();
      showToast(res.data.message || 'تم تحديث المنطقة التعليمية.');
    } catch {
      showToast('تعذر تحديث المنطقة التعليمية.', 'error');
    } finally {
      setChangingRegion(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;

    setSavingEvent(true);
    try {
      const res = await axios.post('/principal/calendar/events', {
        title: eventForm.title.trim(),
        start_date: eventForm.start_date,
        end_date: eventForm.end_date || eventForm.start_date,
        term: eventForm.term ? Number(eventForm.term) : null,
        notes: eventForm.notes.trim() || null,
      });
      setEvents((prev) =>
        [...prev, res.data.event].sort((a, b) => a.start_date.localeCompare(b.start_date))
      );
      setShowAddModal(false);
      setEventForm({
        title: '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        term: '1',
        notes: '',
      });
      showToast(res.data.message || 'تمت إضافة الفعالية المدرسية.');
    } catch (error) {
      const msg =
        Object.values(error.response?.data?.errors || {}).flat()[0] ||
        error.response?.data?.message ||
        'تعذر حفظ الفعالية.';
      showToast(msg, 'error');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (ev) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف فعالية «${ev.title}»؟`))) return;
    setDeletingId(ev.id);
    try {
      const res = await axios.delete(`/principal/calendar/events/${ev.id}`);
      setEvents((prev) => prev.filter((item) => item.id !== ev.id));
      showToast(res.data.message || 'تم حذف الفعالية.');
    } catch {
      showToast('تعذر حذف الفعالية.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (typeFilter && ev.type !== typeFilter) return false;
      if (q) {
        return (
          ev.title.toLowerCase().includes(q) ||
          (ev.notes || '').toLowerCase().includes(q) ||
          ev.start_date.includes(q)
        );
      }
      return true;
    });
  }, [events, typeFilter, search]);

  const eventsPag = usePagination(filteredEvents, 10);

  return (
    <>
      {toast && (
        <div
          className={`no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          {toast.type === 'error' ? (
            <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              التقويم الدراسي {summary?.academic_year ? `(${summary.academic_year})` : ''}
            </h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              مربوط بمنصة التقويم الدراسي الرسمية ({sourceUrl}) مع دعم إضافة الفعاليات الخاصة بمدرستك.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <select
              value={summary?.region || 'rest'}
              disabled={changingRegion}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]"
            >
              {regions.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={syncing}
              onClick={handleSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1F3A5F] hover:bg-[#162B47] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <ArrowPathIcon className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'جاري المزامنة...' : 'مزامنة من المنصة'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              <span>إضافة فعالية مدرسية</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

        {!summary?.is_synced ? (
          <div className="bg-white dark:bg-[#1C2024] border border-dashed border-[#1F3A5F] dark:border-[#60A5FA] rounded-lg p-8 text-center space-y-3">
            <CloudArrowDownIcon className="w-10 h-10 mx-auto text-[#1F3A5F] dark:text-[#93C5FD]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              لم تتم مزامنة التقويم الدراسي بعد
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] max-w-md mx-auto">
              اضغط على زر «مزامنة من المنصة» لسحب جميع المحطات الدراسية والإجازات والمناسبات تلقائياً من منصة التقويم الدراسي.
            </p>
            <button
              type="button"
              disabled={syncing}
              onClick={handleSync}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <ArrowPathIcon className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'جاري السحب والمزامنة...' : 'مزامنة التقويم الدراسي الآن'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                <CalendarDaysIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                <span>الفترة / الأسبوع الحالي</span>
              </div>
              <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                {summary.current_term}
              </div>
              <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                {summary.current_week ? `الأسبوع الدراسي رقم (${summary.current_week})` : `آخر مزامنة: ${summary.synced_at}`}
              </div>
            </div>

            <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                <SunIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                <span>الإجازة القادمة</span>
              </div>
              {summary.next_holiday ? (
                <>
                  <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                    {summary.next_holiday.title}
                  </div>
                  <div className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    بعد {summary.next_holiday.days_remaining} يوم ({summary.next_holiday.start_date})
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#7A869A]">لا توجد إجازات قادمة مسجلة</div>
              )}
            </div>

            <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                <AcademicCapIcon className="w-4 h-4 text-[#1F3A5F] dark:text-[#93C5FD]" />
                <span>الاختبارات القادمة</span>
              </div>
              {summary.next_exam ? (
                <>
                  <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                    {summary.next_exam.title}
                  </div>
                  <div className="text-xs font-semibold text-[#1F3A5F] dark:text-[#93C5FD]">
                    بعد {summary.next_exam.days_remaining} يوم ({summary.next_exam.date})
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#7A869A]">لا توجد اختبارات قادمة مسجلة</div>
              )}
            </div>

            <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                <FlagIcon className="w-4 h-4 text-[#1F3A5F] dark:text-[#93C5FD]" />
                <span>إحصائيات العام الدراسي</span>
              </div>
              <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                {summary.stats?.weeks || 37} أسبوعاً • {summary.stats?.study || 181} يوماً دراسياً
              </div>
              <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                {summary.stats?.hol || 6} إجازات رسمية ({summary.stats?.holDays || 63} يوماً)
              </div>
            </div>
          </div>
        )}

        <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CALENDAR_TYPE_TABS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  typeFilter === key
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#EEF5F2] dark:hover:bg-[#252A30]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="relative">
            <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في الإجازات، الاختبارات، المناسبات، أو فعاليات المدرسة..."
              className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
          {filteredEvents.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              لا توجد أحداث مطابقة للفلتر الحالي.
            </div>
          ) : (
            <>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                    <th className="py-2.5 px-3 font-semibold">الحدث / المناسبة</th>
                    <th className="py-2.5 px-3 font-semibold">التصنيف</th>
                    <th className="py-2.5 px-3 font-semibold">التاريخ الميلادي</th>
                    <th className="py-2.5 px-3 font-semibold">التاريخ الهجري</th>
                    <th className="py-2.5 px-3 font-semibold">المتبقي</th>
                    <th className="no-print py-2.5 px-3 font-semibold text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {eventsPag.paginatedItems.map((ev) => {
                    const diff = daysUntil(ev.start_date);
                    return (
                      <tr
                        key={ev.id}
                        className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C] transition-colors"
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                            <EventTypeIcon type={ev.type} />
                            <span>{ev.title}</span>
                          </div>
                          {ev.notes && (
                            <div className="mt-1 pr-6">
                              <ContentModalButton
                                label="عرض الملاحظة"
                                title="ملاحظات الفعالية"
                                subtitle={ev.title}
                                content={ev.notes}
                                metadata={[
                                  { label: 'الحدث', value: ev.title },
                                  { label: 'التصنيف', value: ev.type_label },
                                  { label: 'التاريخ', value: formatGregorian(ev.start_date) },
                                ]}
                              />
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${eventBadgeStyle(ev.type)}`}>
                            {ev.type_label}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[#374151] dark:text-[#CBD5E1]">
                          <div>{formatGregorian(ev.start_date)}</div>
                          {ev.end_date && ev.end_date !== ev.start_date && (
                            <div className="text-[10.5px] text-[#7A869A]">إلى {ev.end_date}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[#4A5568] dark:text-[#9AA3AF]">
                          {formatHijri(ev.start_date)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {diff === null ? (
                            '—'
                          ) : diff < 0 ? (
                            <span className="text-[#9AA3AF]">مضى</span>
                          ) : diff === 0 ? (
                            <span className="px-2 py-0.5 rounded bg-[#EEF5F2] text-[#1B5E4B] font-bold">
                              اليوم
                            </span>
                          ) : (
                            <span className="font-semibold text-[#1F3A5F] dark:text-[#93C5FD]">
                              بعد {diff} يوم
                            </span>
                          )}
                        </td>
                        <td className="no-print py-2.5 px-3 text-center whitespace-nowrap">
                          {ev.is_school_event ? (
                            <button
                              type="button"
                              disabled={deletingId === ev.id}
                              onClick={() => handleDeleteEvent(ev)}
                              className="inline-flex items-center p-1.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer disabled:opacity-50"
                              title="حذف الفعالية"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-[10.5px] text-[#9AA3AF]">وزاري</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={eventsPag.page}
              totalPages={eventsPag.totalPages}
              totalItems={eventsPag.totalItems}
              perPage={eventsPag.perPage}
              onPageChange={eventsPag.setPage}
            />
            </>
          )}
        </div>
      </div>

      <AddCalendarEventModal
        open={showAddModal}
        eventForm={eventForm}
        setEventForm={setEventForm}
        savingEvent={savingEvent}
        onSubmit={handleCreateEvent}
        onClose={() => setShowAddModal(false)}
      />
    </>
  );
}
