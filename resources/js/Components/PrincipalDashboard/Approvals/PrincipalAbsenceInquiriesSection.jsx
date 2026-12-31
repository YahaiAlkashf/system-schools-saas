import { useCallback, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowUturnRightIcon,
  CheckCircleIcon,
  EyeIcon,
  PrinterIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const STATUS_BADGES = {
  forwarded_to_principal: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
  approved_by_principal: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
  returned_to_vp: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300',
};

export default function PrincipalAbsenceInquiriesSection({ onPendingCountChange = null }) {
  const { auth } = usePage().props;
  const branding = auth?.branding || {};
  const schoolName = auth?.user?.school?.name || 'إدارة المدرسة';

  const [inquiries, setInquiries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, forwarded_to_principal: 0, approved_by_principal: 0, returned_to_vp: 0 });
  const [statusFilter, setStatusFilter] = useState('forwarded_to_principal');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [principalDecision, setPrincipalDecision] = useState('accepted');
  const [principalNotes, setPrincipalNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const inquiriesPag = usePagination(inquiries, 10);

  const showToast = useCallback((text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/approvals/absence-inquiries', {
        params: { status: statusFilter || undefined },
      });
      setInquiries(data.inquiries || []);
      const c = data.counts || { all: 0, forwarded_to_principal: 0, approved_by_principal: 0, returned_to_vp: 0 };
      setCounts(c);
      if (onPendingCountChange) onPendingCountChange(c.forwarded_to_principal || 0);
    } catch {
      showToast('تعذر تحميل استفسارات الغياب.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, onPendingCountChange, showToast]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleOpen = (inq) => {
    setSelected(inq);
    setPrincipalDecision(inq.principal_decision || inq.vp_decision || 'accepted');
    setPrincipalNotes(inq.principal_notes || '');
  };

  const handleReview = async (action) => {
    if (!selected) return;
    setBusy(true);
    try {
      const { data } = await axios.post(`/principal/approvals/absence-inquiries/${selected.id}/review`, {
        action,
        principal_decision: action === 'approve' ? principalDecision : null,
        principal_notes: principalNotes || null,
      });
      showToast(data.message);
      setSelected(null);
      await fetchInquiries();
      router.reload({ only: ['notifications'] });
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر تنفيذ الإجراء.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          className={`no-print px-4 py-2.5 rounded-lg text-xs font-bold border ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Filter Bar */}
      <div className="no-print flex flex-wrap items-center gap-1.5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
        {[
          { id: 'forwarded_to_principal', label: `بانتظار اعتمادك (${counts.forwarded_to_principal})` },
          { id: 'approved_by_principal', label: `معتمد نهائياً (${counts.approved_by_principal})` },
          { id: 'returned_to_vp', label: `مُعاد للوكيل (${counts.returned_to_vp})` },
          { id: '', label: `الكل (${counts.all})` },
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

      {/* List */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] font-bold">
                <th className="py-3 px-4">الرقم / المعلم</th>
                <th className="py-3 px-4">النوع والتاريخ</th>
                <th className="py-3 px-4">توصية الوكيل</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    جاري التحميل...
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    لا توجد استفسارات غياب مطابقة حالياً.
                  </td>
                </tr>
              ) : (
                inquiriesPag.paginatedItems.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{inq.teacher_name}</div>
                      <div className="text-[11px] font-mono text-[#5A6577]">{inq.inquiry_number}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{inq.inquiry_type_label}</div>
                      <div className="text-[11px] text-[#5A6577]">
                        {inq.incident_date}
                        {inq.period_number ? ` — الحصة ${inq.period_number}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {inq.sent_by_principal ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10.5px] font-extrabold">
                          أرسله المدير مباشرة ({inq.creator_name})
                        </span>
                      ) : (
                        <>
                          <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{inq.vp_decision_label || '—'}</div>
                          <div className="text-[11px] text-[#5A6577]">الوكيل: {inq.creator_name}</div>
                        </>
                      )}
                      {(inq.vp_review_notes || inq.teacher_excuse) && (
                        <div className="mt-1">
                          <ContentModalButton
                            label="عرض التوصية"
                            title="توصية الوكيل وإفادة المعلم"
                            subtitle={`${inq.teacher_name} — ${inq.inquiry_number}`}
                            content={[
                              inq.vp_review_notes ? `توصية الوكيل:\n${inq.vp_review_notes}` : null,
                              inq.teacher_excuse ? `إفادة المعلم:\n${inq.teacher_excuse}` : null,
                            ]
                              .filter(Boolean)
                              .join('\n\n')}
                            metadata={[
                              { label: 'المعلم', value: inq.teacher_name },
                              { label: 'الوكيل', value: inq.creator_name },
                              { label: 'التوصية', value: inq.vp_decision_label },
                              { label: 'التاريخ', value: inq.incident_date },
                            ]}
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
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleOpen(inq)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                        <span>{inq.status === 'forwarded_to_principal' ? 'مراجعة واعتماد' : 'معاينة وطباعة'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={inquiriesPag.page}
          totalPages={inquiriesPag.totalPages}
          totalItems={inquiriesPag.totalItems}
          perPage={inquiriesPag.perPage}
          onPageChange={inquiriesPag.setPage}
        />
      </div>

      {/* Review & Printable Official Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 print:static print:bg-white print:p-0"
          dir="rtl"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden print:max-h-none print:shadow-none print:border-0">
            <div className="no-print shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]">
              <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                نموذج استفسار غياب / تأخر معلم — {selected.inquiry_number}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#1F3A5F] text-white text-xs font-bold cursor-pointer"
                >
                  <PrinterIcon className="w-4 h-4" />
                  طباعة المستند
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="p-1 rounded hover:bg-[#E2E6EC] dark:hover:bg-[#2B3036] cursor-pointer"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs print:overflow-visible print:p-0">
              {/* Printable Official Header */}
              <div className="text-center border-b border-[#E2E6EC] pb-3">
                <h2 className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">{schoolName}</h2>
                <p className="text-xs font-bold text-[#1B5E4B] mt-1">
                  نموذج مساءلة واستفسار غياب / تأخر معلم ({selected.inquiry_number})
                </p>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                <div><span className="text-[#5A6577]">اسم المعلم:</span> <strong className="mr-1">{selected.teacher_name}</strong></div>
                <div><span className="text-[#5A6577]">نوع الاستفسار:</span> <strong className="mr-1 text-[#1B5E4B]">{selected.inquiry_type_label}</strong></div>
                <div><span className="text-[#5A6577]">التاريخ:</span> <strong className="mr-1 font-mono">{selected.incident_date}</strong></div>
                <div><span className="text-[#5A6577]">الحصة:</span> <strong className="mr-1">{selected.period_number ? `الحصة ${selected.period_number}` : 'يوم كامل / غير محدد'}</strong></div>
              </div>

              {/* Teacher Excuse */}
              <div className="p-3.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] space-y-2">
                <div className="font-bold text-[#1B5E4B]">1. إفادة وعذر المعلم:</div>
                <p className="whitespace-pre-wrap leading-relaxed text-[#1A202C] dark:text-[#ECEFF4]">
                  {selected.teacher_excuse || '—'}
                </p>
                {selected.attachment_url && (
                  <a href={selected.attachment_url} target="_blank" rel="noreferrer" className="no-print text-[#1D4ED8] font-bold hover:underline inline-block">
                    عرض المرفق المرفوع من المعلم
                  </a>
                )}
              </div>

              {/* VP Recommendation */}
              <div className="p-3.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] space-y-1.5">
                <div className="font-bold text-[#1F3A5F] dark:text-[#93C5FD]">2. مرئيات وتوصية وكيل المدرسة ({selected.creator_name}):</div>
                <div>التوصية: <strong>{selected.vp_decision_label || '—'}</strong></div>
                {selected.vp_review_notes && <p className="text-[#4A5568] dark:text-[#CBD5E1]">{selected.vp_review_notes}</p>}
              </div>

              {/* Principal Decision Form (when forwarded) */}
              {selected.status === 'forwarded_to_principal' ? (
                <div className="no-print p-4 rounded-lg bg-[#EEF5F2]/60 dark:bg-[#1F332C]/30 border border-[#B7DFCF] dark:border-[#2D6A56] space-y-3">
                  <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">3. قرار واعتماد مدير المدرسة:</div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">القرار النهائي</label>
                    <select
                      value={principalDecision}
                      onChange={(e) => setPrincipalDecision(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs font-semibold"
                    >
                      <option value="accepted">قبول العذر (بعذر)</option>
                      <option value="rejected">عدم قبول العذر (بدون عذر)</option>
                      <option value="needs_review">يحتاج متابعة إضافية</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold mb-1">ملاحظات المدير (إلزامية عند الإرجاع)</label>
                    <textarea
                      rows={2}
                      value={principalNotes}
                      onChange={(e) => setPrincipalNotes(e.target.value)}
                      placeholder="اكتب توجيهك أو ملاحظتك..."
                      className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleReview('return')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer"
                    >
                      <ArrowUturnRightIcon className="w-4 h-4" />
                      إرجاع للوكيل
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleReview('approve')}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircleIcon className="w-4 h-4" />
                      اعتماد نهائي بختم المدرسة
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/50 space-y-1">
                  <div className="font-bold text-emerald-800">3. قرار مدير المدرسة ({selected.principal_name || auth?.user?.name}):</div>
                  <div>القرار: <strong>{selected.principal_decision_label || selected.status_label}</strong></div>
                  {selected.principal_notes && <p>{selected.principal_notes}</p>}
                </div>
              )}

              {/* 3 Signatures + Stamp Block */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E2E6EC] text-center">
                <div className="space-y-1">
                  <div className="font-bold text-[11px]">توقيع المعلم</div>
                  <div className="text-[10px] text-[#5A6577]">{selected.teacher_name}</div>
                  {selected.teacher_signature ? (
                    <img src={selected.teacher_signature} alt="توقيع المعلم" className="h-14 mx-auto object-contain" />
                  ) : (
                    <div className="h-14 flex items-center justify-center text-[#9AA3AF]">—</div>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-[11px]">توقيع الوكيل</div>
                  <div className="text-[10px] text-[#5A6577]">{selected.creator_name}</div>
                  {selected.vp_signature ? (
                    <img src={selected.vp_signature} alt="توقيع الوكيل" className="h-14 mx-auto object-contain" />
                  ) : (
                    <div className="h-14 flex items-center justify-center text-[#9AA3AF]">—</div>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-[11px]">اعتماد مدير المدرسة والختم</div>
                  <div className="text-[10px] text-[#5A6577]">{selected.principal_name || auth?.user?.name}</div>
                  <div className="flex items-center justify-center gap-2 min-h-[56px]">
                    {selected.principal_signature && (
                      <img src={selected.principal_signature} alt="توقيع المدير" className="h-14 object-contain" />
                    )}
                    {selected.status === 'approved_by_principal' && branding.stamp_data_uri && (
                      <img src={branding.stamp_data_uri} alt="ختم المدرسة" className="h-14 object-contain opacity-90" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
