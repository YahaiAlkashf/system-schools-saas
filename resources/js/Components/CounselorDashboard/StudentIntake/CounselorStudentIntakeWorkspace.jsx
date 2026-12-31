import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  ClipboardDocumentIcon,
  DocumentCheckIcon,
  EyeIcon,
  LinkIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
  ShareIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const STATUS_BADGE = {
  pending_parent: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
  submitted: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  approved: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
};

export default function CounselorStudentIntakeWorkspace({ students = [], schoolName }) {
  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, pending_parent: 0, submitted: 0, approved: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [customStudentName, setCustomStudentName] = useState('');
  const [creatingLink, setCreatingLink] = useState(false);
  const [generatedLink, setGeneratedLink] = useState(null);

  const [activeRecord, setActiveRecord] = useState(null);
  const [counselorNotes, setCounselorNotes] = useState({
    risk_level: 'normal',
    assessment: '',
    intervention_plan: '',
    confidential_notes: '',
  });
  const [syncToStudent, setSyncToStudent] = useState(true);
  const [savingReview, setSavingReview] = useState(false);
  const [toast, setToast] = useState(null);
  const pag = usePagination(records, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/counselor/student-intake/records', {
        params: { status: statusFilter || undefined, search: search || undefined },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
      setCounts(res.data.counts || { all: 0, pending_parent: 0, submitted: 0, approved: 0 });
    } catch {
      showToast('تعذر تحميل استمارات الحصر.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchRecords, 180);
    return () => clearTimeout(t);
  }, [fetchRecords]);

  const handleCreateLink = async (e) => {
    e.preventDefault();
    if (!selectedStudentId && !customStudentName.trim()) {
      showToast('اختر طالباً من القائمة أو اكتب اسم الطالب.', 'error');
      return;
    }
    setCreatingLink(true);
    try {
      const res = await axios.post('/counselor/student-intake', {
        student_id: selectedStudentId ? Number(selectedStudentId) : null,
        student_name: selectedStudentId ? null : customStudentName.trim(),
      });
      setGeneratedLink(res.data.record);
      setSelectedStudentId('');
      setCustomStudentName('');
      showToast(res.data.message);
      fetchRecords();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر إنشاء الرابط.', 'error');
    } finally {
      setCreatingLink(false);
    }
  };

  const buildWhatsappUrl = (rec) => {
    const text = `السلام عليكم ورحمة الله وبركاته،\nولي أمر الطالب: ${rec.student_name}\nنأمل منكم تعبئة «استمارة بيانات الطالب الشاملة» الخاصة بالتوجيه الطلابي في ${schoolName} عبر الرابط الآمن التالي:\n${rec.public_url}\nشكراً لتعاونكم.`;
    const digits = String(rec.parent_phone || '').replace(/\D/g, '');
    const intlPhone = digits.startsWith('05') ? `966${digits.slice(1)}` : digits;
    return intlPhone
      ? `https://wa.me/${intlPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const copyLink = (url) => {
    navigator.clipboard?.writeText(url);
    showToast('تم نسخ الرابط بنجاح.');
  };

  const handleOpenRecord = async (item) => {
    try {
      const res = await axios.get(`/counselor/student-intake/${item.id}`, {
        headers: { Accept: 'application/json' },
      });
      const rec = res.data.record;
      setActiveRecord(rec);
      setCounselorNotes({
        risk_level: rec.counselor_notes?.risk_level || 'normal',
        assessment: rec.counselor_notes?.assessment || '',
        intervention_plan: rec.counselor_notes?.intervention_plan || '',
        confidential_notes: rec.counselor_notes?.confidential_notes || '',
      });
      setSyncToStudent(true);
    } catch {
      showToast('تعذر فتح الاستمارة.', 'error');
    }
  };

  const handleReview = async (action) => {
    if (!activeRecord) return;
    setSavingReview(true);
    try {
      const res = await axios.put(`/counselor/student-intake/${activeRecord.id}/review`, {
        action,
        counselor_notes: counselorNotes,
        sync_to_student: syncToStudent,
      });
      setActiveRecord((prev) => ({
        ...prev,
        status: res.data.record.status,
        status_label: res.data.record.status_label,
        synced_to_student: res.data.record.synced_to_student,
        approved_at: res.data.record.approved_at,
        counselor_signature: res.data.record.counselor_signature,
      }));
      showToast(res.data.message);
      fetchRecords();
    } catch {
      showToast('تعذر حفظ المراجعة.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDelete = async (rec) => {
    if (!(await confirmDialog(`حذف استمارة الطالب «${rec.student_name}»؟`))) return;
    try {
      await axios.delete(`/counselor/student-intake/${rec.id}`);
      showToast('تم حذف الاستمارة بنجاح.');
      fetchRecords();
    } catch {
      showToast('تعذر حذف الاستمارة.', 'error');
    }
  };

  return (
    <>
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

      {!activeRecord ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">استمارة بيانات الطالب الشاملة (واتساب)</h1>
              <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                إنشاء رابط آمن لولي الأمر لتعبئة بيانات الطالب الصحية والأسرية والاقتصادية، ومراجعتها واعتمادها مع المزامنة التلقائية
              </p>
            </div>

            <a
              href="/counselor/student-intake/export"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              <span>تصدير Excel (CSV)</span>
            </a>
          </div>

          {/* Generate Parent Link Card */}
          <form
            onSubmit={handleCreateLink}
            className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              <LinkIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
              <span>إنشاء رابط استمارة جديد لمشاركته مع ولي الأمر عبر واتساب</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="md:col-span-5 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              >
                <option value="">-- اختر طالباً من سجل المدرسة --</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.grade || '—'} {st.classroom || ''})
                  </option>
                ))}
              </select>

              <input
                type="text"
                disabled={Boolean(selectedStudentId)}
                value={customStudentName}
                onChange={(e) => setCustomStudentName(e.target.value)}
                placeholder="أو اكتب اسم طالب مستجد غير مسجل بعد..."
                className="md:col-span-4 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={creatingLink}
                className="md:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <ShareIcon className="w-4 h-4" />
                <span>{creatingLink ? 'جاري الإنشاء...' : 'توليد رابط ولي الأمر'}</span>
              </button>
            </div>

            {generatedLink && (
              <div className="rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#BFE0D2] dark:border-[#2D8A6E] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    رابط جاهز للطالب: {generatedLink.student_name}
                  </div>
                  <div className="text-[11px] font-mono text-[#374151] dark:text-[#CBD5E1] truncate">
                    {generatedLink.public_url}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyLink(generatedLink.public_url)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white dark:bg-[#1C2024] border border-[#1B5E4B] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                  >
                    <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                    <span>نسخ الرابط</span>
                  </button>
                  <a
                    href={buildWhatsappUrl(generatedLink)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-bold"
                  >
                    <span>إرسال عبر واتساب</span>
                  </a>
                </div>
              </div>
            )}
          </form>

          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: '', label: 'الكل', count: counts.all },
              { key: 'submitted', label: 'واردة للمراجعة', count: counts.submitted },
              { key: 'pending_parent', label: 'بانتظار ولي الأمر', count: counts.pending_parent },
              { key: 'approved', label: 'معتمدة', count: counts.approved },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/10 text-[10px] font-bold">{tab.count}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3">
            <div className="relative">
              <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم الطالب، ولي الأمر، الجوال، أو الصف..."
                className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#5A6577]">جاري تحميل الاستمارات...</div>
            ) : records.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <DocumentCheckIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
                <p className="text-xs font-semibold text-[#5A6577]">لا توجد استمارات حصر بعد.</p>
              </div>
            ) : (
              <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-semibold">الطالب</th>
                      <th className="py-2.5 px-3 font-semibold">ولي الأمر والجوال</th>
                      <th className="py-2.5 px-3 font-semibold">الحالة</th>
                      <th className="py-2.5 px-3 font-semibold">التاريخ</th>
                      <th className="py-2.5 px-3 font-semibold text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {pag.paginatedItems.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{rec.student_name}</div>
                          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                            {rec.grade || '—'} {rec.classroom ? `• ${rec.classroom}` : ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                          <div>{rec.guardian_name || '—'}</div>
                          <div className="font-mono text-[11px]">{rec.parent_phone || '—'}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[rec.status] || STATUS_BADGE.pending_parent}`}>
                            {rec.status_label}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">
                          {rec.submitted_at || rec.created_at}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenRecord(rec)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                            >
                              <EyeIcon className="w-3.5 h-3.5" />
                              <span>مراجعة</span>
                            </button>
                            <a
                              href={buildWhatsappUrl(rec)}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-1 rounded bg-[#16A34A]/15 text-[#15803D] dark:text-[#86EFAC] text-[11px] font-semibold"
                              title="مشاركة عبر واتساب"
                            >
                              واتساب
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDelete(rec)}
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
                page={pag.page}
                totalPages={pag.totalPages}
                totalItems={pag.totalItems}
                perPage={pag.perPage}
                onPageChange={pag.setPage}
              />
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveRecord(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
              >
                <ArrowRightIcon className="w-4 h-4" />
                <span>العودة للقائمة</span>
              </button>
              <div>
                <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  استمارة الطالب: {activeRecord.student_name}
                </h1>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  الحالة: {activeRecord.status_label} {activeRecord.synced_to_student ? '• تمت مزامنة البيانات مع سجل الطلاب' : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1B5E4B] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>طباعة / PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Parent Submitted Sections */}
            <div className="lg:col-span-7 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 text-xs">
              <h2 className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
                البيانات الواردة من ولي الأمر
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-[#5A6577]">ولي الأمر:</span> <strong>{activeRecord.guardian_name || '—'}</strong></div>
                <div><span className="text-[#5A6577]">جوال ولي الأمر:</span> <strong className="font-mono">{activeRecord.parent_phone || '—'}</strong></div>
                <div><span className="text-[#5A6577]">رقم الطوارئ:</span> <strong className="font-mono">{activeRecord.payload?.emergency_phone || '—'}</strong></div>
                <div><span className="text-[#5A6577]">وسيلة النقل:</span> <strong>{activeRecord.payload?.transport_type || '—'}</strong></div>
                <div><span className="text-[#5A6577]">يقيم الطالب مع:</span> <strong>{activeRecord.payload?.lives_with || '—'}</strong></div>
                <div><span className="text-[#5A6577]">الوضع الاقتصادي:</span> <strong>{activeRecord.payload?.economic_status || '—'}</strong></div>
                <div className="col-span-2"><span className="text-[#5A6577]">الاحتياجات الفعلية:</span> <strong>{activeRecord.payload?.financial_needs || 'لا يوجد'}</strong></div>
                <div><span className="text-[#5A6577]">الحالة الصحية:</span> <strong>{activeRecord.payload?.health_status || '—'}</strong></div>
                <div><span className="text-[#5A6577]">الأمراض / الأدوية:</span> <strong>{activeRecord.payload?.chronic_diseases || activeRecord.payload?.medications || 'لا يوجد'}</strong></div>
                <div className="col-span-2"><span className="text-[#5A6577]">ملاحظات نفسية/سلوكية:</span> <strong>{activeRecord.payload?.psychological_notes || 'لا يوجد'}</strong></div>
                <div><span className="text-[#5A6577]">المستوى الدراسي:</span> <strong>{activeRecord.payload?.academic_level || '—'}</strong></div>
                <div><span className="text-[#5A6577]">المواهب والهوايات:</span> <strong>{activeRecord.payload?.talents_hobbies || '—'}</strong></div>
                <div className="col-span-2"><span className="text-[#5A6577]">ملاحظات ولي الأمر:</span> <strong>{activeRecord.payload?.parent_general_notes || '—'}</strong></div>
              </div>

              {activeRecord.parent_signature && (
                <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                  <div className="text-[11px] font-semibold text-[#5A6577] mb-1">توقيع ولي الأمر:</div>
                  <img src={activeRecord.parent_signature} alt="توقيع ولي الأمر" className="max-h-16 bg-white p-1.5 rounded border border-[#E2E6EC]" />
                </div>
              )}
            </div>

            {/* Section 7: Counselor Assessment & Approval */}
            <div className="no-print lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                القسم السابع: تقييم واعتماد الموجّه الطلابي
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">مستوى الأولوية / المتابعة</label>
                  <select
                    value={counselorNotes.risk_level}
                    onChange={(e) => setCounselorNotes({ ...counselorNotes, risk_level: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  >
                    <option value="normal">عادي (لا يتطلب تدخلاً عاجلاً)</option>
                    <option value="medium">متوسط (يحتاج متابعة دورية)</option>
                    <option value="high">عاجل / أولوية قصوى (فتح دراسة حالة)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">التقييم الإرشادي الأولي</label>
                  <textarea
                    rows={3}
                    value={counselorNotes.assessment}
                    onChange={(e) => setCounselorNotes({ ...counselorNotes, assessment: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">خطة التدخل والتوصيات</label>
                  <textarea
                    rows={3}
                    value={counselorNotes.intervention_plan}
                    onChange={(e) => setCounselorNotes({ ...counselorNotes, intervention_plan: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  />
                </div>

                {activeRecord.student_id && (
                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncToStudent}
                      onChange={(e) => setSyncToStudent(e.target.checked)}
                      className="mt-0.5 rounded text-[#1B5E4B]"
                    />
                    <span className="text-[11px] text-[#374151] dark:text-[#D1D5DB]">
                      تحديث البيانات الأساسية في سجل الطالب تلقائياً عند الاعتماد (ولي الأمر، الجوال، الطوارئ، الحالة الصحية، النقل، والعنوان)
                    </span>
                  </label>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={() => handleReview('save_notes')}
                    className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    حفظ الملاحظات
                  </button>
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={() => handleReview('approve')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <CheckBadgeIcon className="w-4 h-4" />
                    <span>اعتماد الاستمارة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
