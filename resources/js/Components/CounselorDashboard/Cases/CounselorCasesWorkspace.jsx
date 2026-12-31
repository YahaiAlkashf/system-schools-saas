import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  FolderOpenIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const STATUS_BADGE = {
  open: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  in_progress: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
  closed: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
};

const SEVERITY_BADGE = {
  high: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  medium: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
  low: 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]',
};

const CATEGORIES = [
  { value: 'psychological', label: 'نفسية' },
  { value: 'behavioral', label: 'سلوكية' },
  { value: 'health', label: 'صحية' },
  { value: 'family', label: 'أسرية' },
  { value: 'economic', label: 'اقتصادية' },
  { value: 'academic', label: 'تعليمية / تأخر دراسي' },
];

const SESSION_TYPES = [
  { value: 'individual', label: 'جلسة فردية مع الطالب' },
  { value: 'parent_meeting', label: 'لقاء مع ولي الأمر' },
  { value: 'teacher_coordination', label: 'تنسيق مع معلم / وكيل' },
  { value: 'group', label: 'جلسة إرشادية جماعية' },
  { value: 'follow_up', label: 'متابعة هاتفية' },
];

export default function CounselorCasesWorkspace({ students = [] }) {
  const [cases, setCases] = useState([]);
  const [counts, setCounts] = useState({ all: 0, open: 0, in_progress: 0, closed: 0, high: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [newCase, setNewCase] = useState({
    student_id: '',
    student_name: '',
    category: 'behavioral',
    severity: 'medium',
    referral_source: 'معلم',
    summary: '',
    intervention_plan: '',
  });
  const [creating, setCreating] = useState(false);

  const [activeCase, setActiveCase] = useState(null);
  const [editCase, setEditCase] = useState({
    status: 'open',
    severity: 'medium',
    intervention_plan: '',
    outcome_notes: '',
  });
  const [updatingCase, setUpdatingCase] = useState(false);

  const [newSession, setNewSession] = useState({
    session_date: new Date().toISOString().slice(0, 10),
    session_type: 'individual',
    notes: '',
    recommendations: '',
    next_session_date: '',
  });
  const [addingSession, setAddingSession] = useState(false);

  const [toast, setToast] = useState(null);
  const pag = usePagination(cases, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/counselor/cases/records', {
        params: {
          status: statusFilter || undefined,
          category: categoryFilter || undefined,
          search: search || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setCases(res.data.cases || []);
      setCounts(res.data.counts || { all: 0, open: 0, in_progress: 0, closed: 0, high: 0 });
    } catch {
      showToast('تعذر تحميل الحالات السرية.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchCases, 180);
    return () => clearTimeout(t);
  }, [fetchCases]);

  const handleCreateCase = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await axios.post('/counselor/cases', {
        student_id: newCase.student_id ? Number(newCase.student_id) : null,
        student_name: newCase.student_id ? null : newCase.student_name.trim(),
        category: newCase.category,
        severity: newCase.severity,
        referral_source: newCase.referral_source,
        summary: newCase.summary,
        intervention_plan: newCase.intervention_plan || null,
      });
      showToast(res.data.message);
      setNewCase({
        student_id: '',
        student_name: '',
        category: 'behavioral',
        severity: 'medium',
        referral_source: 'معلم',
        summary: '',
        intervention_plan: '',
      });
      setShowCreate(false);
      fetchCases();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      showToast(firstErr || err.response?.data?.message || 'تعذر فتح الحالة.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleOpenCase = async (item) => {
    try {
      const res = await axios.get(`/counselor/cases/${item.id}`, {
        headers: { Accept: 'application/json' },
      });
      const c = res.data.case;
      setActiveCase(c);
      setEditCase({
        status: c.status,
        severity: c.severity,
        intervention_plan: c.intervention_plan || '',
        outcome_notes: c.outcome_notes || '',
      });
    } catch {
      showToast('تعذر فتح ملف الحالة.', 'error');
    }
  };

  const handleUpdateCase = async (e) => {
    e.preventDefault();
    if (!activeCase) return;
    setUpdatingCase(true);
    try {
      const res = await axios.put(`/counselor/cases/${activeCase.id}`, editCase);
      setActiveCase((prev) => ({
        ...prev,
        status: res.data.case.status,
        status_label: res.data.case.status_label,
        severity: res.data.case.severity,
        severity_label: res.data.case.severity_label,
        closed_at: res.data.case.closed_at,
        intervention_plan: editCase.intervention_plan,
        outcome_notes: editCase.outcome_notes,
      }));
      showToast(res.data.message);
      fetchCases();
    } catch {
      showToast('تعذر تحديث ملف الحالة.', 'error');
    } finally {
      setUpdatingCase(false);
    }
  };

  const handleAddSession = async (e) => {
    e.preventDefault();
    if (!activeCase) return;
    setAddingSession(true);
    try {
      const res = await axios.post(`/counselor/cases/${activeCase.id}/sessions`, {
        session_date: newSession.session_date,
        session_type: newSession.session_type,
        notes: newSession.notes,
        recommendations: newSession.recommendations || null,
        next_session_date: newSession.next_session_date || null,
      });
      setActiveCase((prev) => ({
        ...prev,
        status: res.data.case_status,
        status_label: res.data.case_status_label,
        sessions: [res.data.session, ...(prev.sessions || [])],
      }));
      setEditCase((prev) => ({ ...prev, status: res.data.case_status }));
      setNewSession({
        session_date: new Date().toISOString().slice(0, 10),
        session_type: 'individual',
        notes: '',
        recommendations: '',
        next_session_date: '',
      });
      showToast(res.data.message);
      fetchCases();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      showToast(firstErr || 'تعذر توثيق الجلسة.', 'error');
    } finally {
      setAddingSession(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!activeCase || !await confirmDialog('حذف محضر هذه الجلسة؟')) return;
    try {
      await axios.delete(`/counselor/cases/${activeCase.id}/sessions/${sessionId}`);
      setActiveCase((prev) => ({
        ...prev,
        sessions: (prev.sessions || []).filter((s) => s.id !== sessionId),
      }));
      showToast('تم حذف الجلسة.');
      fetchCases();
    } catch {
      showToast('تعذر حذف الجلسة.', 'error');
    }
  };

  const handleDeleteCase = async (item) => {
    if (!(await confirmDialog(`حذف ملف الحالة (${item.case_number}) للطالب «${item.student_name}»؟`))) return;
    try {
      await axios.delete(`/counselor/cases/${item.id}`);
      showToast('تم حذف ملف الحالة بنجاح.');
      fetchCases();
    } catch {
      showToast('تعذر حذف الحالة.', 'error');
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

      {!activeCase ? (
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">سجل الحالات الفردية السرية والجلسات</h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[10.5px] font-bold">
                  <LockClosedIcon className="w-3 h-3" />
                  <span>سري ومقيد</span>
                </span>
              </div>
              <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                إدارة حالات الطلاب النفسية والسلوكية والصحية والأسرية وتوثيق الجلسات الإرشادية المتسلسلة بسرية تامة
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCreate(!showCreate)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              <span>فتح حالة إرشادية جديدة</span>
            </button>
          </div>

          {/* Create Case Form */}
          {showCreate && (
            <form
              onSubmit={handleCreateCase}
              className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3"
            >
              <div className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">فتح ملف حالة سرية جديد</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <select
                  value={newCase.student_id}
                  onChange={(e) => setNewCase({ ...newCase, student_id: e.target.value })}
                  className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  <option value="">-- اختر الطالب من سجل المدرسة --</option>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.grade || '—'} {st.classroom || ''})
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  disabled={Boolean(newCase.student_id)}
                  placeholder="أو اكتب اسم الطالب يدوياً..."
                  value={newCase.student_name}
                  onChange={(e) => setNewCase({ ...newCase, student_name: e.target.value })}
                  className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] disabled:opacity-50"
                />

                <select
                  value={newCase.category}
                  onChange={(e) => setNewCase({ ...newCase, category: e.target.value })}
                  className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>

                <select
                  value={newCase.severity}
                  onChange={(e) => setNewCase({ ...newCase, severity: e.target.value })}
                  className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                >
                  <option value="low">درجة الأولوية: منخفضة</option>
                  <option value="medium">درجة الأولوية: متوسطة</option>
                  <option value="high">درجة الأولوية: عاجلة / حرجة</option>
                </select>

                <input
                  type="text"
                  placeholder="مصدر التحويل (معلم، وكيل، ولي أمر، ذاتي...)"
                  value={newCase.referral_source}
                  onChange={(e) => setNewCase({ ...newCase, referral_source: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />

                <textarea
                  rows={3}
                  required
                  placeholder="وصف وملخص الحالة السري *"
                  value={newCase.summary}
                  onChange={(e) => setNewCase({ ...newCase, summary: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />

                <textarea
                  rows={2}
                  placeholder="خطة التدخل الإرشادي المقترحة (اختياري)"
                  value={newCase.intervention_plan}
                  onChange={(e) => setNewCase({ ...newCase, intervention_plan: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {creating ? 'جاري الفتح...' : 'حفظ وفتح الملف السري'}
                </button>
              </div>
            </form>
          )}

          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: '', label: 'الكل', count: counts.all },
              { key: 'open', label: 'مفتوحة', count: counts.open },
              { key: 'in_progress', label: 'قيد المتابعة', count: counts.in_progress },
              { key: 'closed', label: 'مغلقة', count: counts.closed },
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

          {/* Search & Category Filter */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث برقم الحالة، اسم الطالب، أو الملخص..."
                className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            >
              <option value="">كل التصنيفات</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Cases Table */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#5A6577]">جاري تحميل الحالات...</div>
            ) : cases.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <FolderOpenIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
                <p className="text-xs font-semibold text-[#5A6577]">لا توجد حالات مسجلة في هذه القائمة.</p>
              </div>
            ) : (
              <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-semibold">رقم الملف</th>
                      <th className="py-2.5 px-3 font-semibold">الطالب</th>
                      <th className="py-2.5 px-3 font-semibold">التصنيف والأولوية</th>
                      <th className="py-2.5 px-3 font-semibold">الجلسات</th>
                      <th className="py-2.5 px-3 font-semibold">الحالة</th>
                      <th className="py-2.5 px-3 font-semibold text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {pag.paginatedItems.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
                          {item.case_number}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{item.student_name}</div>
                          <div className="text-[11px] text-[#5A6577]">
                            {item.grade || '—'} {item.classroom ? `• ${item.classroom}` : ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[10.5px] font-semibold">
                              {item.category_label}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${SEVERITY_BADGE[item.severity] || SEVERITY_BADGE.medium}`}>
                              {item.severity_label}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                          {item.sessions_count} جلسة
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[item.status] || STATUS_BADGE.open}`}>
                            {item.status_label}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenCase(item)}
                              className="px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                            >
                              فتح الملف
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCase(item)}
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
                onClick={() => setActiveCase(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
              >
                <ArrowRightIcon className="w-4 h-4" />
                <span>العودة للحالات</span>
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    ملف حالة: {activeCase.student_name} ({activeCase.case_number})
                  </h1>
                  <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[activeCase.status] || STATUS_BADGE.open}`}>
                    {activeCase.status_label}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  التصنيف: {activeCase.category_label} • فتح بتاريخ: {activeCase.opened_at}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1B5E4B] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>طباعة التقرير السري</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Case Summary & Plan */}
            <form
              onSubmit={handleUpdateCase}
              className="lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3 text-xs"
            >
              <h2 className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">بيانات وخطة التدخل للحالة</h2>

              <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
                <div className="font-semibold text-[#5A6577]">وصف الحالة:</div>
                <div className="leading-6 whitespace-pre-wrap">{activeCase.summary}</div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold mb-1">حالة المتابعة</label>
                  <select
                    value={editCase.status}
                    onChange={(e) => setEditCase({ ...editCase, status: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  >
                    <option value="open">مفتوحة</option>
                    <option value="in_progress">قيد المتابعة</option>
                    <option value="closed">مغلقة</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">درجة الأولوية</label>
                  <select
                    value={editCase.severity}
                    onChange={(e) => setEditCase({ ...editCase, severity: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  >
                    <option value="low">منخفضة</option>
                    <option value="medium">متوسطة</option>
                    <option value="high">عاجلة / حرجة</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">خطة التدخل الإرشادي</label>
                <textarea
                  rows={3}
                  value={editCase.intervention_plan}
                  onChange={(e) => setEditCase({ ...editCase, intervention_plan: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">نتائج المتابعة وملاحظات الإغلاق</label>
                <textarea
                  rows={3}
                  value={editCase.outcome_notes}
                  onChange={(e) => setEditCase({ ...editCase, outcome_notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
              </div>

              <button
                type="submit"
                disabled={updatingCase}
                className="no-print w-full py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {updatingCase ? 'جاري التحديث...' : 'حفظ تحديثات الملف'}
              </button>
            </form>

            {/* Sessions Timeline + Add Session */}
            <div className="lg:col-span-7 space-y-4">
              <form
                onSubmit={handleAddSession}
                className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3 text-xs"
              >
                <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">توثيق جلسة إرشادية جديدة</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="date"
                    required
                    value={newSession.session_date}
                    onChange={(e) => setNewSession({ ...newSession, session_date: e.target.value })}
                    className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  />
                  <select
                    value={newSession.session_type}
                    onChange={(e) => setNewSession({ ...newSession, session_type: e.target.value })}
                    className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  >
                    {SESSION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newSession.next_session_date}
                    onChange={(e) => setNewSession({ ...newSession, next_session_date: e.target.value })}
                    title="موعد الجلسة القادمة (اختياري)"
                    className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="محضر وملاحظات الجلسة السري *"
                  value={newSession.notes}
                  onChange={(e) => setNewSession({ ...newSession, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
                <input
                  type="text"
                  placeholder="التوصيات والخطوة القادمة (اختياري)"
                  value={newSession.recommendations}
                  onChange={(e) => setNewSession({ ...newSession, recommendations: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={addingSession}
                    className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold cursor-pointer disabled:opacity-50"
                  >
                    {addingSession ? 'جاري الحفظ...' : 'إضافة الجلسة للسجل'}
                  </button>
                </div>
              </form>

              <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  سجل الجلسات المتسلسل ({activeCase.sessions?.length || 0})
                </h2>

                {!activeCase.sessions?.length ? (
                  <p className="text-xs text-[#5A6577] py-4 text-center">لم يتم توثيق جلسات لهذه الحالة بعد.</p>
                ) : (
                  <div className="space-y-3">
                    {activeCase.sessions.map((s) => (
                      <div
                        key={s.id}
                        className="p-3.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold text-[10.5px]">
                              {s.session_type_label}
                            </span>
                            <span className="font-mono text-[11px] text-[#5A6577]">{s.session_date}</span>
                            {s.next_session_date && (
                              <span className="text-[10.5px] text-[#B45309] dark:text-[#FCD34D]">
                                • القادمة: {s.next_session_date}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(s.id)}
                            className="no-print p-1 rounded text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="leading-6 whitespace-pre-wrap text-[#1A202C] dark:text-[#ECEFF4]">{s.notes}</p>
                        {s.recommendations && (
                          <div className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">
                            التوصية: {s.recommendations}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
