import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowTopRightOnSquareIcon,
  ChartBarSquareIcon,
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

export default function AdminOperationalPlanWorkspace({ domains = [] }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, in_progress: 0, completion_rate: 0, by_domain: {} });
  const [termFilter, setTermFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    domain: domains[0]?.value || 'staff_attendance',
    term: '1',
    title: '',
    target_indicator: '',
    evidence_summary: '',
    evidence_link: '',
    due_date: '',
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const pag = usePagination(tasks, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/admin-staff/operational-plan/records', {
        params: {
          term: termFilter || undefined,
          domain: domainFilter || undefined,
          status: statusFilter || undefined,
          search: search || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setTasks(res.data.tasks || []);
      setStats(res.data.stats || { total: 0, completed: 0, in_progress: 0, completion_rate: 0, by_domain: {} });
    } catch {
      showToast('تعذر تحميل بنود الخطة التشغيلية.', 'error');
    } finally {
      setLoading(false);
    }
  }, [termFilter, domainFilter, statusFilter, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchTasks, 180);
    return () => clearTimeout(t);
  }, [fetchTasks]);

  const handleStore = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.post('/admin-staff/operational-plan', {
        ...form,
        term: Number(form.term),
        evidence_link: form.evidence_link.trim() || null,
        due_date: form.due_date || null,
      });
      showToast(res.data.message);
      setForm({
        domain: domains[0]?.value || 'staff_attendance',
        term: '1',
        title: '',
        target_indicator: '',
        evidence_summary: '',
        evidence_link: '',
        due_date: '',
      });
      setShowAdd(false);
      fetchTasks();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      showToast(firstErr || 'تعذر إضافة البند.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    try {
      const res = await axios.put(`/admin-staff/operational-plan/${task.id}`, { status: nextStatus });
      showToast(res.data.message);
      fetchTasks();
    } catch {
      showToast('تعذر تحديث حالة البند.', 'error');
    }
  };

  const handleDelete = async (task) => {
    if (!(await confirmDialog(`حذف البند «${task.title}»؟`))) return;
    try {
      await axios.delete(`/admin-staff/operational-plan/${task.id}`);
      showToast('تم حذف البند بنجاح.');
      fetchTasks();
    } catch {
      showToast('تعذر حذف البند.', 'error');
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

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            الخطة التشغيلية الفصلية وملف الشواهد الرقمية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            توثيق مهام وشواهد المساعد الإداري عبر المجالات الخمسة ومتابعة نسبة الإنجاز الحية والطباعة الرسمية A4
          </p>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة الخطة والشواهد A4</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إضافة بند وشاهد</span>
          </button>
        </div>
      </div>

      {/* Live Progress Card */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <ChartBarSquareIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">مؤشر إنجاز الخطة التشغيلية</div>
              <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                مكتمل وموثق: <strong className="font-mono">{stats.completed}</strong> من <strong className="font-mono">{stats.total}</strong> بند
              </div>
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] font-mono">
            {stats.completion_rate}%
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
          <div
            className="h-full bg-[#1B5E4B] dark:bg-[#2D8A6E] transition-all duration-300"
            style={{ width: `${stats.completion_rate}%` }}
          />
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <form
          onSubmit={handleStore}
          className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3 text-xs"
        >
          <div className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">إضافة بند تشغيلي وشاهد رقمي جديد</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            >
              {domains.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>

            <select
              value={form.term}
              onChange={(e) => setForm({ ...form, term: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            >
              <option value="1">الفصل الدراسي الأول</option>
              <option value="2">الفصل الدراسي الثاني</option>
              <option value="3">الفصل الدراسي الثالث</option>
            </select>

            <input
              type="text"
              required
              placeholder="عنوان البند / المهمة التشغيلية *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <input
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <input
              type="text"
              placeholder="مؤشر الأداء / المستهدف (اختياري)"
              value={form.target_indicator}
              onChange={(e) => setForm({ ...form, target_indicator: e.target.value })}
              className="md:col-span-3 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <textarea
              rows={2}
              placeholder="وصف الشاهد والتوثيق (اختياري)"
              value={form.evidence_summary}
              onChange={(e) => setForm({ ...form, evidence_summary: e.target.value })}
              className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <input
              type="url"
              placeholder="رابط ملف الشاهد الرقمي (Google Drive / OneDrive...)"
              value={form.evidence_link}
              onChange={(e) => setForm({ ...form, evidence_link: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ البند والشاهد'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
        <div className="relative md:col-span-5">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في البنود والمؤشرات والشواهد..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          />
        </div>
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="md:col-span-3 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
        >
          <option value="">كل المجالات الخمسة</option>
          {domains.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
        <select
          value={termFilter}
          onChange={(e) => setTermFilter(e.target.value)}
          className="md:col-span-2 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
        >
          <option value="">كل الفصول</option>
          <option value="1">الفصل الأول</option>
          <option value="2">الفصل الثاني</option>
          <option value="3">الفصل الثالث</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-2 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
        >
          <option value="">كل الحالات</option>
          <option value="in_progress">قيد التنفيذ</option>
          <option value="completed">مكتمل وموثق</option>
        </select>
      </div>

      {/* Tasks Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#5A6577]">جاري تحميل بنود الخطة...</div>
        ) : tasks.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ChartBarSquareIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
            <p className="text-xs font-semibold text-[#5A6577]">لا توجد بنود تشغيلية مضافة بعد.</p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                  <th className="py-2.5 px-3 font-semibold">المجال والفصل</th>
                  <th className="py-2.5 px-3 font-semibold">البند والمؤشر</th>
                  <th className="py-2.5 px-3 font-semibold">الشاهد الرقمي</th>
                  <th className="py-2.5 px-3 font-semibold">الحالة</th>
                  <th className="no-print py-2.5 px-3 font-semibold text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((task) => {
                  const isDone = task.status === 'completed';
                  return (
                    <tr key={task.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{task.domain_label}</div>
                        <div className="text-[10.5px] text-[#5A6577]">الفصل {task.term}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{task.title}</div>
                        {task.target_indicator && (
                          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{task.target_indicator}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ContentModalButton
                            label="عرض الشاهد"
                            title="وصف الشاهد والتوثيق"
                            subtitle={`${task.title} — ${task.domain_label}`}
                            content={task.evidence_summary}
                            metadata={[
                              { label: 'المجال', value: task.domain_label },
                              { label: 'الفصل', value: `الفصل ${task.term}` },
                              { label: 'المؤشر المستهدف', value: task.target_indicator },
                              { label: 'الحالة', value: task.status_label },
                            ]}
                          />
                          {task.evidence_link && (
                            <a
                              href={task.evidence_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold hover:underline"
                            >
                              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                              <span>فتح رابط الشاهد</span>
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(task)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer ${
                            isDone
                              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                              : 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]'
                          }`}
                        >
                          {isDone ? <CheckCircleIcon className="w-3.5 h-3.5" /> : <ClockIcon className="w-3.5 h-3.5" />}
                          <span>{task.status_label}</span>
                        </button>
                      </td>
                      <td className="no-print py-2.5 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDelete(task)}
                          className="p-1 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] cursor-pointer"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={pag.page}
            totalPages={pag.totalPages}
            totalItems={pag.totalItems}
            perPage={pag.perPage}
            onPageChange={pag.setPage}
            className="no-print"
          />
          </>
        )}
      </div>
    </div>
  );
}
