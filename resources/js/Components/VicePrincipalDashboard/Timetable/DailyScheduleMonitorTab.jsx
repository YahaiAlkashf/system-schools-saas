import { useCallback, useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowPathIcon,
  ArrowUturnRightIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  UserPlusIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import SendAbsenceInquiryModal from '../AbsenceInquiries/SendAbsenceInquiryModal';
import SubstituteTeacherModal from '../../PrincipalDashboard/Timetable/SubstituteTeacherModal';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const STATUS_META = {
  pending_teacher: {
    label: 'بانتظار رد المعلم',
    badge: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  submitted_by_teacher: {
    label: 'تم استلام العذر',
    badge: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  forwarded_to_principal: {
    label: 'بانتظار اعتماد المدير',
    badge: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  approved_by_principal: {
    label: 'معتمد نهائياً',
    badge: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  returned_to_vp: {
    label: 'مُعاد للوكيل',
    badge: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
};

export default function DailyScheduleMonitorTab({
  initialDate,
  apiBase = '/vice-principal/absence-inquiries',
  isPrincipal = false,
}) {
  const todayStr = initialDate || new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(todayStr);
  const [monitor, setMonitor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [substituteTeacher, setSubstituteTeacher] = useState(null);

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  const [inquiryConfig, setInquiryConfig] = useState(null);
  const [activeReview, setActiveReview] = useState(null);
  const [decision, setDecision] = useState('accepted');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchMonitor = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      try {
        const { data } = await axios.get(`${apiBase}/daily-monitor`, {
          params: { date },
        });
        setMonitor(data);
      } catch {
        if (!silent) showToast('تعذر تحميل بيانات متابعة الجدول اليومي.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [apiBase, date, showToast]
  );

  useEffect(() => {
    fetchMonitor(false);
  }, [fetchMonitor]);

  const rows = monitor?.rows || [];
  const stats = monitor?.stats || {};

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (q) {
        const match =
          row.name.toLowerCase().includes(q) ||
          (row.subject || '').toLowerCase().includes(q) ||
          (row.phone || '').includes(q);
        if (!match) return false;
      }

      if (filterMode === 'has_periods') return row.periods_count > 0;
      if (filterMode === 'sent') return row.inquiries.length > 0;
      if (filterMode === 'opened') return row.inquiries.some((i) => Boolean(i.opened_at));
      if (filterMode === 'replied') {
        return row.inquiries.some((i) =>
          isPrincipal
            ? i.status === 'forwarded_to_principal'
            : i.status === 'submitted_by_teacher' || i.status === 'returned_to_vp'
        );
      }
      return true;
    });
  }, [rows, search, filterMode, isPrincipal]);

  const pag = usePagination(filteredRows, 10);

  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('تم نسخ رابط استفسار الغياب للمعلم.');
    } catch {
      // ignore
    }
  };

  const handleOpenReview = (inq) => {
    setActiveReview(inq);
    setDecision(inq.principal_decision || inq.vp_decision || 'accepted');
    setReviewNotes(isPrincipal ? inq.principal_notes || '' : inq.vp_review_notes || '');
  };

  const handleSubmitReview = async (action = 'approve') => {
    if (!activeReview) return;
    setSubmittingReview(true);
    try {
      if (isPrincipal) {
        const { data } = await axios.post(`/principal/approvals/absence-inquiries/${activeReview.id}/review`, {
          action,
          principal_decision: action === 'approve' ? decision : null,
          principal_notes: reviewNotes || null,
        });
        showToast(data.message);
        router.reload({ only: ['notifications'] });
      } else {
        const { data } = await axios.post(`/vice-principal/absence-inquiries/${activeReview.id}/forward`, {
          vp_decision: decision,
          vp_review_notes: reviewNotes || null,
        });
        showToast(data.message);
      }
      setActiveReview(null);
      await fetchMonitor(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر تنفيذ الإجراء.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          className={`fixed bottom-5 start-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-md text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Compact Top Bar: Date + Day + Filters + Refresh Button */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-bold"
            />
            <span className="px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-extrabold">
              {monitor?.day_label || 'اليوم الدراسي'}
            </span>
            {monitor?.is_weekend && (
              <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                إجازة نهاية الأسبوع
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالمعلم أو المادة..."
                className="w-full ps-9 pe-3 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchMonitor(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <ArrowPathIcon className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          {[
            { id: 'all', label: `الكل (${rows.length})` },
            { id: 'has_periods', label: `لديهم حصص اليوم (${stats.teachers_with_periods ?? 0})` },
            { id: 'sent', label: `أُرسل استفسار (${stats.inquiries_sent ?? 0})` },
            { id: 'opened', label: `تم فتح الرابط (${stats.links_opened ?? 0})` },
            {
              id: 'replied',
              label: isPrincipal
                ? `بانتظار اعتماد المدير (${rows.filter((r) => r.inquiries.some((i) => i.status === 'forwarded_to_principal')).length})`
                : `وصل عذر — بانتظارك (${stats.pending_vp_review ?? 0})`,
            },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterMode(pill.id)}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                filterMode === pill.id
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Clean Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] font-bold">
                <th className="py-3 px-4 whitespace-nowrap">المعلم</th>
                <th className="py-3 px-4">حصص اليوم ({stats.total_periods_today ?? 0})</th>
                <th className="py-3 px-4 whitespace-nowrap">المرسِل وحالة الاستفسار</th>
                <th className="py-3 px-4">العذر / الملاحظة</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#7A869A]">
                    جاري تحميل جدول اليوم...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#7A869A]">
                    لا توجد بيانات مطابقة لهذا اليوم.
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((row) => {
                  const latest = row.latest_inquiry;
                  const statusMeta = latest ? STATUS_META[latest.status] : null;
                  const canVpReview =
                    !isPrincipal &&
                    latest &&
                    !latest.sent_by_principal &&
                    (latest.status === 'submitted_by_teacher' || latest.status === 'returned_to_vp');
                  const canPrincipalReview =
                    isPrincipal && latest && latest.status === 'forwarded_to_principal';

                  return (
                    <tr
                      key={row.id}
                      className={`hover:bg-[#F8FAFC] dark:hover:bg-[#22272C] transition-colors ${
                        canVpReview || canPrincipalReview ? 'bg-blue-50/30 dark:bg-blue-950/15' : ''
                      }`}
                    >
                      {/* Teacher */}
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-extrabold text-xs flex items-center justify-center shrink-0">
                            {row.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">{row.name}</div>
                            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                              {row.subject || '—'} {row.phone ? `• ${row.phone}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Today's Periods */}
                      <td className="py-3 px-4 align-top">
                        {row.periods.length === 0 ? (
                          <span className="text-[11px] text-[#8A94A6]">لا توجد حصص</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {row.periods.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() =>
                                  setInquiryConfig({
                                    teacher: row,
                                    type: 'class_lateness',
                                    date,
                                    period: p.period_number,
                                    subject: p.subject || row.subject || '',
                                  })
                                }
                                title="اضغط لإرسال استفسار تأخر عن هذه الحصة"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F3F5F7] dark:bg-[#14171A] hover:bg-amber-50 border border-[#E2E6EC] dark:border-[#2B3036] hover:border-amber-300 text-[11px] font-bold cursor-pointer"
                              >
                                <ClockIcon className="w-3 h-3 text-[#1B5E4B]" />
                                <span>ح{p.period_number}</span>
                                {p.classroom_name && (
                                  <span className="text-[#5A6577] font-normal">({p.classroom_name})</span>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* Sender & Live Tracking */}
                      <td className="py-3 px-4 align-top">
                        {!latest ? (
                          <span className="text-[11px] text-[#8A94A6]">—</span>
                        ) : (
                          <div className="space-y-1.5">
                            {/* Sender badge */}
                            <div>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-extrabold ${
                                  latest.sent_by_principal
                                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                                    : 'bg-slate-100 dark:bg-[#252A30] text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {latest.sent_by_principal
                                  ? `أرسله المدير (${latest.creator_name})`
                                  : `أرسله الوكيل (${latest.creator_name})`}
                              </span>
                            </div>

                            {/* Delivery + Opened + Status */}
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold border border-emerald-200">
                                تم الإرسال
                              </span>
                              <span
                                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                  latest.opened_at
                                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                                    : 'bg-slate-50 text-slate-400 border-slate-200'
                                }`}
                              >
                                <EyeIcon className="w-3 h-3" />
                                <span>{latest.opened_at ? `فُتح ${latest.opened_at.slice(11, 16)}` : 'لم يُفتح'}</span>
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                  statusMeta?.badge || ''
                                }`}
                              >
                                {statusMeta?.label || latest.status_label}
                              </span>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Excuse / Notes */}
                      <td className="py-3 px-4 align-top max-w-xs">
                        {latest?.teacher_excuse ? (
                          <div className="space-y-1.5">
                            <ContentModalButton
                              label="عرض العذر"
                              title="عذر المعلم"
                              subtitle={`${row.name} — ${latest.inquiry_type_label} (${date})`}
                              content={latest.teacher_excuse}
                              metadata={[
                                { label: 'الحالة', value: statusMeta?.label || latest.status_label },
                                { label: 'قرار المدير', value: latest.principal_decision_label },
                                { label: 'توصية الوكيل', value: latest.vp_decision_label },
                              ]}
                            />
                            <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
                              {latest.attachment_url && (
                                <a
                                  href={latest.attachment_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-bold text-blue-600 hover:underline"
                                >
                                  عرض المرفق
                                </a>
                              )}
                              {latest.principal_decision_label && (
                                <span className="font-bold text-emerald-700">
                                  قرار المدير: {latest.principal_decision_label}
                                </span>
                              )}
                              {latest.vp_decision_label && !latest.principal_decision_label && (
                                <span className="text-[#5A6577]">
                                  توصية الوكيل: {latest.vp_decision_label}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : latest ? (
                          <span className="text-[11px] text-[#7A869A]">
                            {latest.inquiry_type_label}
                            {latest.period_number ? ` (الحصة ${latest.period_number})` : ''} — بانتظار الرد
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#9AA3AF]">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 align-top text-center whitespace-nowrap">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setInquiryConfig({
                                teacher: row,
                                type: 'full_day_absence',
                                date,
                                period: '',
                                subject: row.subject || '',
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-100 text-[11px] font-bold cursor-pointer"
                          >
                            <PaperAirplaneIcon className="w-3.5 h-3.5" />
                            <span>استفسار غياب</span>
                          </button>

                          {row.periods?.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSubstituteTeacher(row)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#1B5E4B]/30 text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#1B5E4B] hover:text-white text-[11px] font-bold cursor-pointer transition-colors"
                            >
                              <UserPlusIcon className="w-3.5 h-3.5" />
                              <span>إضافة معلم بديل</span>
                            </button>
                          )}

                          {latest?.status === 'pending_teacher' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyLink(latest.public_url)}
                                className="p-1.5 rounded-md bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] cursor-pointer"
                                title="نسخ رابط الاستفسار"
                              >
                                <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={latest.wa_me_url}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-1.5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-bold"
                                title="إرسال عبر واتساب"
                              >
                                واتساب
                              </a>
                            </>
                          )}

                          {canVpReview && (
                            <button
                              type="button"
                              onClick={() => handleOpenReview(latest)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold cursor-pointer"
                            >
                              <CheckBadgeIcon className="w-3.5 h-3.5" />
                              <span>مراجعة وتحويل</span>
                            </button>
                          )}

                          {canPrincipalReview && (
                            <button
                              type="button"
                              onClick={() => handleOpenReview(latest)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold cursor-pointer"
                            >
                              <CheckBadgeIcon className="w-3.5 h-3.5" />
                              <span>مراجعة واعتماد</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={pag.page}
          totalPages={pag.totalPages}
          totalItems={pag.totalItems}
          perPage={pag.perPage}
          onPageChange={pag.setPage}
        />
      </div>

      {/* Send Absence Inquiry Modal */}
      <SendAbsenceInquiryModal
        open={Boolean(inquiryConfig)}
        onClose={() => setInquiryConfig(null)}
        teacher={inquiryConfig?.teacher || null}
        defaultType={inquiryConfig?.type || 'full_day_absence'}
        defaultDate={inquiryConfig?.date || date}
        defaultPeriod={inquiryConfig?.period || ''}
        defaultSubject={inquiryConfig?.subject || ''}
        apiBase={apiBase}
        onCreated={() => fetchMonitor(true)}
      />

      {/* Review Modal (VP Forward OR Principal Final Approve/Return) */}
      {activeReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]">
              <div>
                <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                  {isPrincipal ? 'اعتماد عذر المعلم — قرار مدير المدرسة' : 'مراجعة عذر المعلم وتحويله لمدير المدرسة'}
                </h3>
                <p className="text-[11px] text-[#5A6577]">
                  {activeReview.teacher_name} — {activeReview.inquiry_type_label} ({activeReview.incident_date})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReview(null)}
                className="p-1 rounded hover:bg-[#E2E6EC] cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2 text-xs">
                <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">عذر المعلم:</div>
                <p className="text-[#1A202C] dark:text-[#ECEFF4] whitespace-pre-wrap leading-relaxed">
                  {activeReview.teacher_excuse}
                </p>
                {activeReview.attachment_url && (
                  <a
                    href={activeReview.attachment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    فتح المرفق الطبي / الإثبات
                  </a>
                )}
                {activeReview.teacher_signature && (
                  <div className="pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                    <span className="text-[10px] text-[#5A6577] block mb-1">توقيع المعلم:</span>
                    <img
                      src={activeReview.teacher_signature}
                      alt="توقيع المعلم"
                      className="h-14 object-contain bg-white rounded border border-[#E2E6EC] p-1"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                  {isPrincipal ? 'قرار مدير المدرسة' : 'توصية وكيل المدرسة'}
                </label>
                <select
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
                >
                  <option value="accepted">قبول العذر (بعذر)</option>
                  <option value="rejected">عدم قبول العذر (بدون عذر)</option>
                  <option value="needs_review">يحتاج مراجعة إضافية</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                  ملاحظات (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="أضف ملاحظة..."
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setActiveReview(null)}
                  className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                {isPrincipal && !activeReview.sent_by_principal && (
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleSubmitReview('return')}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                  >
                    <ArrowUturnRightIcon className="w-4 h-4" />
                    <span>إرجاع للوكيل</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={() => handleSubmitReview('approve')}
                  className="px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {submittingReview
                    ? 'جاري التنفيذ...'
                    : isPrincipal
                      ? 'اعتماد نهائي'
                      : 'اعتماد وتحويل للمدير'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <SubstituteTeacherModal
        isOpen={Boolean(substituteTeacher)}
        onClose={() => setSubstituteTeacher(null)}
        teacher={substituteTeacher}
        date={date}
        dayOfWeek={monitor?.day_of_week ?? new Date(date).getDay()}
        apiPrefix={isPrincipal ? '/principal/timetable' : '/vice-principal/timetable'}
        onAssigned={() => {
          fetchMonitor?.(date, true);
        }}
      />
    </div>
  );
}
