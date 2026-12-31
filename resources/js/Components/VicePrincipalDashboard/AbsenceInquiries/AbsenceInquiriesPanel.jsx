import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  CheckCircleIcon,
  ClipboardDocumentIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const STATUS_BADGES = {
  pending_teacher: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300',
  submitted_by_teacher: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
  forwarded_to_principal: 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300',
  approved_by_principal: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
  returned_to_vp: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300',
};

export default function AbsenceInquiriesPanel() {
  const [inquiries, setInquiries] = useState([]);
  const [counts, setCounts] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeReview, setActiveReview] = useState(null);
  const [vpDecision, setVpDecision] = useState('accepted');
  const [vpReviewNotes, setVpReviewNotes] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);
  const pag = usePagination(inquiries, 10);

  const showToast = useCallback((text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/vice-principal/absence-inquiries', {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
        },
      });
      setInquiries(data.inquiries || []);
      setCounts(data.counts || {});
    } catch {
      showToast('تعذر تحميل استفسارات الغياب.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchInquiries, 180);
    return () => clearTimeout(timer);
  }, [fetchInquiries]);

  const handleOpenReview = (inq) => {
    setActiveReview(inq);
    setVpDecision(inq.vp_decision || 'accepted');
    setVpReviewNotes(inq.vp_review_notes || '');
  };

  const handleForward = async (e) => {
    e.preventDefault();
    if (!activeReview) return;
    setBusyId(activeReview.id);
    try {
      const { data } = await axios.post(`/vice-principal/absence-inquiries/${activeReview.id}/forward`, {
        vp_decision: vpDecision,
        vp_review_notes: vpReviewNotes || null,
      });
      showToast(data.message);
      setActiveReview(null);
      await fetchInquiries();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر تحويل الاستفسار للمدير.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inq) => {
    if (!(await confirmDialog(`هل تريد حذف استفسار الغياب رقم ${inq.inquiry_number}؟`))) return;
    setBusyId(inq.id);
    try {
      const { data } = await axios.delete(`/vice-principal/absence-inquiries/${inq.id}`);
      showToast(data.message);
      await fetchInquiries();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر حذف الاستفسار.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('تم نسخ رابط استفسار الغياب.');
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-bold border ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: '', label: `الكل (${counts.all ?? 0})` },
            { id: 'submitted_by_teacher', label: `بانتظار مراجعتك (${counts.submitted_by_teacher ?? 0})` },
            { id: 'pending_teacher', label: `بانتظار رد المعلم (${counts.pending_teacher ?? 0})` },
            { id: 'returned_to_vp', label: `مُعاد من المدير (${counts.returned_to_vp ?? 0})` },
            { id: 'forwarded_to_principal', label: `لدى المدير (${counts.forwarded_to_principal ?? 0})` },
            { id: 'approved_by_principal', label: `معتمد نهائياً (${counts.approved_by_principal ?? 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المعلم أو الرقم..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold">
                <th className="py-3 px-4">الرقم / المعلم</th>
                <th className="py-3 px-4">النوع والتاريخ</th>
                <th className="py-3 px-4">عذر المعلم</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    جاري تحميل الاستفسارات...
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    لا توجد استفسارات غياب مسجلة حالياً. يمكنك إرسال استفسار من «دليل المعلمين» أو «الجدول وحصص الانتظار».
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{inq.teacher_name}</div>
                      <div className="text-[11px] font-mono text-[#5A6577]">{inq.inquiry_number}</div>
                      {inq.sent_by_principal && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">
                          أرسله المدير ({inq.creator_name})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{inq.inquiry_type_label}</div>
                      <div className="text-[11px] text-[#5A6577]">
                        {inq.incident_date}
                        {inq.period_number ? ` — الحصة ${inq.period_number}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      {inq.teacher_excuse ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ContentModalButton
                            label="عرض العذر"
                            title="عذر المعلم"
                            subtitle={`${inq.teacher_name} — ${inq.inquiry_type_label} (${inq.incident_date})`}
                            content={inq.teacher_excuse}
                            metadata={[
                              { label: 'رقم الاستفسار', value: inq.inquiry_number },
                              { label: 'الحالة', value: inq.status_label },
                              { label: 'توصية الوكيل', value: inq.vp_decision_label },
                              { label: 'ملاحظة المدير', value: inq.principal_notes },
                            ]}
                          />
                          {inq.attachment_url && (
                            <a
                              href={inq.attachment_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] font-bold text-[#1D4ED8] hover:underline"
                            >
                              عرض المرفق
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#7A869A]">بانتظار رد المعلم...</span>
                      )}
                      {inq.principal_notes && inq.status === 'returned_to_vp' && (
                        <div className="mt-1">
                          <ContentModalButton
                            label="عرض الملاحظة"
                            title="ملاحظة المدير"
                            subtitle={`${inq.teacher_name} — ${inq.inquiry_number}`}
                            content={inq.principal_notes}
                            className="border-red-200 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100"
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          STATUS_BADGES[inq.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {inq.status_label}
                      </span>
                      {inq.vp_decision_label && (
                        <div className="text-[10px] text-[#5A6577] mt-1">توصيتك: {inq.vp_decision_label}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {inq.status === 'pending_teacher' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCopy(inq.public_url)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#1A202C] dark:text-[#ECEFF4] text-[11px] font-bold cursor-pointer"
                            >
                              <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                              نسخ الرابط
                            </button>
                            <a
                              href={inq.wa_me_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#16A34A] text-white text-[11px] font-bold"
                            >
                              <PaperAirplaneIcon className="w-3.5 h-3.5" />
                              واتساب
                            </a>
                          </>
                        )}

                        {(inq.status === 'submitted_by_teacher' || inq.status === 'returned_to_vp') && (
                          <button
                            type="button"
                            onClick={() => handleOpenReview(inq)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1B5E4B] text-white text-[11px] font-bold cursor-pointer"
                          >
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                            مراجعة وتحويل للمدير
                          </button>
                        )}

                        {inq.status !== 'approved_by_principal' && (
                          <button
                            type="button"
                            disabled={busyId === inq.id}
                            onClick={() => handleDelete(inq)}
                            className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            title="حذف"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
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

      {/* VP Review & Forward Modal */}
      {activeReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
          dir="rtl"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveReview(null);
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="shrink-0 px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]">
              <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                مراجعة عذر المعلم وتحويله لمدير المدرسة
              </h3>
              <p className="text-[11px] text-[#5A6577]">
                {activeReview.teacher_name} — {activeReview.inquiry_type_label} ({activeReview.incident_date})
              </p>
            </div>

            <form onSubmit={handleForward} className="flex-1 overflow-y-auto p-5 space-y-4">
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
                    className="inline-block text-[11px] font-bold text-[#1D4ED8] hover:underline"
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
                  توصية وكيل المدرسة
                </label>
                <select
                  value={vpDecision}
                  onChange={(e) => setVpDecision(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
                >
                  <option value="accepted">قبول العذر (بعذر)</option>
                  <option value="rejected">عدم قبول العذر (بدون عذر)</option>
                  <option value="needs_review">يحتاج مراجعة إضافية من المدير</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                  مرئيات وملاحظات الوكيل (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={vpReviewNotes}
                  onChange={(e) => setVpReviewNotes(e.target.value)}
                  placeholder="أضف توصيتك أو ملاحظاتك لمدير المدرسة..."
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
                <button
                  type="submit"
                  disabled={busyId === activeReview.id}
                  className="px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {busyId === activeReview.id ? 'جاري التحويل...' : 'اعتماد وتحويل للمدير'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
