import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  BeakerIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClipboardDocumentListIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import ResourcesManagerTab from './ResourcesManagerTab';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const DAYS = [
  { offset: 0, label: 'الأحد' },
  { offset: 1, label: 'الإثنين' },
  { offset: 2, label: 'الثلاثاء' },
  { offset: 3, label: 'الأربعاء' },
  { offset: 4, label: 'الخميس' },
];

const PERIODS = [1, 2, 3, 4, 5, 6, 7];

const STATUS_BADGE = {
  pending: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
  approved: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  completed: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
  rejected: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
};

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function LabsResourcesWorkspace({
  teachers = [],
  classrooms = [],
  schoolName = '',
  resourceTypes = [],
  apiBase = '/principal/labs-resources',
}) {
  const [activeTab, setActiveTab] = useState('grid'); // 'grid' | 'bookings' | 'analytics' | 'resources'
  const [resources, setResources] = useState([]);
  const [weekStart, setWeekStart] = useState('');
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [weekBookings, setWeekBookings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const bookingsPag = usePagination(bookings, 10);
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, completed: 0, rejected: 0 });
  const [analytics, setAnalytics] = useState({ by_resource: [], top_teachers: [] });
  const [loading, setLoading] = useState(true);

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    school_resource_id: '',
    teacher_user_id: '',
    classroom_id: '',
    booking_date: new Date().toISOString().slice(0, 10),
    period_number: 1,
    subject: '',
    lesson_topic: '',
  });
  const [savingBooking, setSavingBooking] = useState(false);

  const [reportModal, setReportModal] = useState(null);
  const [reportForm, setReportForm] = useState({
    room_condition: 'سليمة وجاهزة للاستخدام التالي',
    rating: 'ممتاز (100%)',
    execution_report: '',
  });
  const [savingReport, setSavingReport] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/records`, {
        params: {
          week_start: weekStart || undefined,
          resource_id: selectedResourceId || undefined,
          status: statusFilter || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setResources(res.data.resources || []);
      if (!weekStart && res.data.week_start) {
        setWeekStart(res.data.week_start);
      }
      setWeekBookings(res.data.week_bookings || []);
      setBookings(res.data.bookings || []);
      setCounts(res.data.counts || { all: 0, pending: 0, approved: 0, completed: 0, rejected: 0 });
      setAnalytics(res.data.analytics || { by_resource: [], top_teachers: [] });
    } catch {
      showToast('تعذر تحميل بيانات المعامل ومصادر التعلم.', 'error');
    } finally {
      setLoading(false);
    }
  }, [apiBase, weekStart, selectedResourceId, statusFilter, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openQuickBook = (dateStr, period) => {
    setBookingForm({
      school_resource_id: selectedResourceId || String(resources[0]?.id || ''),
      teacher_user_id: '',
      classroom_id: '',
      booking_date: dateStr,
      period_number: period,
      subject: '',
      lesson_topic: '',
    });
    setShowBookingModal(true);
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setSavingBooking(true);
    try {
      const res = await axios.post(`${apiBase}/bookings`, {
        school_resource_id: Number(bookingForm.school_resource_id),
        teacher_user_id: Number(bookingForm.teacher_user_id),
        classroom_id: bookingForm.classroom_id ? Number(bookingForm.classroom_id) : null,
        booking_date: bookingForm.booking_date,
        period_number: Number(bookingForm.period_number),
        subject: bookingForm.subject,
        lesson_topic: bookingForm.lesson_topic || null,
      });
      showToast(res.data.message);
      setShowBookingModal(false);
      fetchData();
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      showToast(firstErr || err.response?.data?.message || 'تعذر تسجيل الحجز.', 'error');
    } finally {
      setSavingBooking(false);
    }
  };

  const handleStatusChange = async (booking, status) => {
    try {
      const res = await axios.put(`${apiBase}/bookings/${booking.id}`, { status });
      showToast(res.data.message);
      fetchData();
    } catch {
      showToast('تعذر تحديث الحالة.', 'error');
    }
  };

  const openReportModal = (booking) => {
    setReportModal(booking);
    setReportForm({
      room_condition: booking.room_condition || 'سليمة وجاهزة للاستخدام التالي',
      rating: booking.rating || 'ممتاز (100%)',
      execution_report:
        booking.execution_report ||
        `تم تنفيذ حصة (${booking.subject}) في (${booking.resource_name}) بواسطة المعلم ${booking.teacher_name} بنجاح وتفاعل إيجابي من الطلاب.`,
    });
  };

  const handleSaveReport = async (e) => {
    e.preventDefault();
    if (!reportModal) return;
    setSavingReport(true);
    try {
      const res = await axios.put(`${apiBase}/bookings/${reportModal.id}`, {
        status: 'completed',
        ...reportForm,
      });
      showToast(res.data.message);
      setReportModal(null);
      fetchData();
    } catch {
      showToast('تعذر حفظ تقرير التنفيذ.', 'error');
    } finally {
      setSavingReport(false);
    }
  };

  const handleDelete = async (booking) => {
    if (!(await confirmDialog('هل أنت متأكد من إلغاء هذا الحجز؟'))) return;
    try {
      await axios.delete(`${apiBase}/bookings/${booking.id}`);
      showToast('تم إلغاء الحجز بنجاح.');
      fetchData();
    } catch {
      showToast('تعذر إلغاء الحجز.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            منظومة حجز المعامل ومصادر التعلم التفاعلية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            الجدول الأسبوعي للقاعات والمعامل لمنع التداخل، توثيق تنفيذ الحصص العملية، وتقارير تفعيل المعلمين
          </p>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة A4</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickBook(weekStart || new Date().toISOString().slice(0, 10), 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>حجز قاعة / معمل</span>
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
        {[
          { id: 'grid', label: 'الجدول الأسبوعي التفاعلي', Icon: CalendarDaysIcon },
          { id: 'bookings', label: `سجل الحجوزات والتقارير (${counts.all})`, Icon: ClipboardDocumentListIcon },
          { id: 'resources', label: `إدارة المعامل والقاعات (${resources.length})`, Icon: BeakerIcon },
          { id: 'analytics', label: 'تقارير التفعيل والإنجاز', Icon: ChartBarIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]'
            }`}
          >
            <tab.Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Manage School Labs & Rooms */}
      {activeTab === 'resources' && (
        <ResourcesManagerTab
          resources={resources}
          resourceTypes={resourceTypes}
          apiBase={apiBase}
          onNotify={showToast}
          onChanged={(deletedId) => {
            if (deletedId && String(selectedResourceId) === String(deletedId)) {
              setSelectedResourceId('');
            }
            fetchData();
          }}
        />
      )}

      {/* Tab 1: Weekly Interactive Grid */}
      {activeTab === 'grid' && (
        <div className="space-y-4">
          <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs">
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-semibold"
            >
              <option value="">جميع القاعات والمعامل ({resources.length})</option>
              {resources.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>

            {weekStart && (
              <div className="flex items-center gap-2 mr-auto">
                <button
                  type="button"
                  onClick={() => setWeekStart(addDays(weekStart, -7))}
                  className="px-2.5 py-1 rounded border border-[#D4DAE2] dark:border-[#2B3036] cursor-pointer"
                >
                  الأسبوع السابق
                </button>
                <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                  {weekStart} ⟵ {addDays(weekStart, 4)}
                </span>
                <button
                  type="button"
                  onClick={() => setWeekStart(addDays(weekStart, 7))}
                  className="px-2.5 py-1 rounded border border-[#D4DAE2] dark:border-[#2B3036] cursor-pointer"
                >
                  الأسبوع القادم
                </button>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#5A6577]">جاري تحميل الجدول الأسبوعي...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-bold w-28 border-l border-[#E2E6EC] dark:border-[#2B3036]">اليوم / التاريخ</th>
                      {PERIODS.map((p) => (
                        <th key={p} className="py-2.5 px-2 font-bold text-center border-l border-[#E2E6EC] dark:border-[#2B3036] last:border-l-0">
                          الحصة {p}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {DAYS.map((day) => {
                      const dateStr = weekStart ? addDays(weekStart, day.offset) : '';
                      return (
                        <tr key={day.offset} className="align-top">
                          <td className="py-3 px-3 bg-[#F9FAFB] dark:bg-[#171A1E] border-l border-[#E2E6EC] dark:border-[#2B3036]">
                            <div className="font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">{day.label}</div>
                            <div className="text-[10px] font-mono text-[#7A869A]">{dateStr}</div>
                          </td>
                          {PERIODS.map((p) => {
                            const cellBookings = weekBookings.filter(
                              (b) => b.booking_date === dateStr && b.period_number === p && b.status !== 'rejected'
                            );
                            return (
                              <td
                                key={p}
                                className="p-1.5 border-l border-[#E2E6EC] dark:border-[#2B3036] last:border-l-0 min-w-[115px]"
                              >
                                <div className="space-y-1">
                                  {cellBookings.map((b) => (
                                    <div
                                      key={b.id}
                                      className="p-1.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#BFE0D2] dark:border-[#2D8A6E]/50 text-[10.5px]"
                                    >
                                      <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE] truncate">
                                        {b.resource_name}
                                      </div>
                                      <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                                        {b.teacher_name}
                                      </div>
                                      <div className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF] truncate">
                                        {b.subject}
                                      </div>
                                    </div>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() => openQuickBook(dateStr, p)}
                                    className="no-print w-full py-1 rounded border border-dashed border-[#D4DAE2] dark:border-[#2B3036] hover:border-[#1B5E4B] text-[10px] text-[#7A869A] hover:text-[#1B5E4B] cursor-pointer"
                                  >
                                    + حجز
                                  </button>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Bookings List & Execution Reports */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap gap-2">
            {[
              { key: '', label: 'الكل', count: counts.all },
              { key: 'approved', label: 'معتمدة', count: counts.approved },
              { key: 'completed', label: 'منفّذة بتقرير', count: counts.completed },
              { key: 'pending', label: 'قيد الانتظار', count: counts.pending },
              { key: 'rejected', label: 'مرفوضة', count: counts.rejected },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/10 text-[10px] font-bold">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
            {bookings.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <BeakerIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
                <p className="text-xs text-[#5A6577]">لا توجد حجوزات مطابقة.</p>
              </div>
            ) : (
              <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-semibold">القاعة / المعمل</th>
                      <th className="py-2.5 px-3 font-semibold">المعلم والمادة</th>
                      <th className="py-2.5 px-3 font-semibold">التاريخ والحصة</th>
                      <th className="py-2.5 px-3 font-semibold">الحالة</th>
                      <th className="no-print py-2.5 px-3 font-semibold text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {bookingsPag.paginatedItems.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                        <td className="py-2.5 px-3 font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                          {b.resource_name}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold">{b.teacher_name}</div>
                          <div className="text-[11px] text-[#5A6577]">
                            {b.subject} {b.classroom_name ? `• ${b.classroom_name}` : ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">
                          {b.booking_date} • حصة {b.period_number}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[b.status] || STATUS_BADGE.approved}`}>
                            {b.status_label}
                          </span>
                        </td>
                        <td className="no-print py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1.5">
                            {b.status !== 'completed' && (
                              <button
                                type="button"
                                onClick={() => openReportModal(b)}
                                className="px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                              >
                                توثيق التنفيذ
                              </button>
                            )}
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(b, 'approved')}
                                className="px-2 py-1 rounded bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-semibold cursor-pointer"
                              >
                                اعتماد
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(b)}
                              className="p-1 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] cursor-pointer"
                            >
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={bookingsPag.page}
                totalPages={bookingsPag.totalPages}
                totalItems={bookingsPag.totalItems}
                perPage={bookingsPag.perPage}
                onPageChange={bookingsPag.setPage}
              />
              </>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Analytics & Teacher Activation Report */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              تفعيل القاعات والمعامل ({schoolName})
            </h2>
            <div className="space-y-3">
              {(analytics.by_resource || []).map((r) => (
                <div key={r.id} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold">{r.name}</span>
                    <span className="font-mono text-[#1B5E4B] dark:text-[#7AC7AE] font-bold">
                      {r.total_bookings} حجز ({r.completed_reports ?? r.completed_bookings} منفّذ)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
                    <div
                      className="h-full bg-[#1B5E4B] dark:bg-[#2D8A6E]"
                      style={{ width: `${Math.min(100, r.total_bookings * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              المعلمون الأكثر تفعيلاً للمعامل ومصادر التعلم
            </h2>
            {!analytics.top_teachers?.length ? (
              <p className="text-xs text-[#5A6577] py-6 text-center">لا توجد بيانات تفعيل مسجلة بعد.</p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs">
                {analytics.top_teachers.map((t, idx) => (
                  <div key={t.teacher_id} className="py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-mono font-bold text-[11px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-bold">{t.teacher_name}</span>
                    </div>
                    <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {t.total_bookings} حصة ({t.completed_reports} بتقرير)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Booking Modal */}
      {showBookingModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBooking}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 w-full max-w-lg space-y-3 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">حجز قاعة / معمل تعليمي</h3>
              <button type="button" onClick={() => setShowBookingModal(false)} className="cursor-pointer">
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">القاعة / المعمل *</label>
                <select
                  required
                  value={bookingForm.school_resource_id}
                  onChange={(e) => setBookingForm({ ...bookingForm, school_resource_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  {resources.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">المعلم *</label>
                <select
                  required
                  value={bookingForm.teacher_user_id}
                  onChange={(e) => {
                    const t = teachers.find((x) => String(x.id) === e.target.value);
                    setBookingForm({
                      ...bookingForm,
                      teacher_user_id: e.target.value,
                      subject: bookingForm.subject || t?.subject || '',
                    });
                  }}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  <option value="">-- اختر المعلم --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">الفصل (اختياري)</label>
                <select
                  value={bookingForm.classroom_id}
                  onChange={(e) => setBookingForm({ ...bookingForm, classroom_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  <option value="">-- بدون تحديد --</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">التاريخ *</label>
                <input
                  type="date"
                  required
                  value={bookingForm.booking_date}
                  onChange={(e) => setBookingForm({ ...bookingForm, booking_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">الحصة *</label>
                <select
                  value={bookingForm.period_number}
                  onChange={(e) => setBookingForm({ ...bookingForm, period_number: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  {PERIODS.map((p) => (
                    <option key={p} value={p}>الحصة {p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">المادة الدراسية *</label>
                <input
                  type="text"
                  required
                  value={bookingForm.subject}
                  onChange={(e) => setBookingForm({ ...bookingForm, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">عنوان الدرس / التجربة</label>
                <input
                  type="text"
                  value={bookingForm.lesson_topic}
                  onChange={(e) => setBookingForm({ ...bookingForm, lesson_topic: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={savingBooking}
                className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {savingBooking ? 'جاري الحجز...' : 'تأكيد الحجز'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Execution Report Modal */}
      {reportModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReport}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 w-full max-w-lg space-y-3 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                توثيق تنفيذ الحصة ({reportModal.resource_name})
              </h3>
              <button type="button" onClick={() => setReportModal(null)} className="cursor-pointer">
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block font-semibold mb-1">حالة القاعة والأجهزة بعد الحصة</label>
              <select
                value={reportForm.room_condition}
                onChange={(e) => setReportForm({ ...reportForm, room_condition: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
              >
                <option value="سليمة وجاهزة للاستخدام التالي">سليمة وجاهزة للاستخدام التالي</option>
                <option value="تمت إعادة ترتيب القاعة والأجهزة بنجاح">تمت إعادة ترتيب القاعة والأجهزة بنجاح</option>
                <option value="تحتاج صيانة دورية / استهلاك مواد مخبرية">تحتاج صيانة دورية / استهلاك مواد مخبرية</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">تقييم تنفيذ الحصة</label>
              <select
                value={reportForm.rating}
                onChange={(e) => setReportForm({ ...reportForm, rating: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
              >
                <option value="ممتاز (100%)">ممتاز (100%)</option>
                <option value="جيد جداً">جيد جداً</option>
                <option value="جيد">جيد</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">ملخص تقرير تنفيذ الحصة</label>
              <textarea
                rows={4}
                required
                value={reportForm.execution_report}
                onChange={(e) => setReportForm({ ...reportForm, execution_report: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={savingReport}
                className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {savingReport ? 'جاري الحفظ...' : 'حفظ وترحيل التقرير للإنجاز'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
