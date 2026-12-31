import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const CATEGORIES = [
  { value: 'maintenance', label: 'صيانة مباني وتكييف وكهرباء' },
  { value: 'utilities', label: 'انقطاع خدمات (مياه / اتصالات / إنترنت)' },
  { value: 'tech_support', label: 'الدعم الفني وأنظمة (نور / فارس / مدرستي)' },
  { value: 'safety', label: 'حالة طارئة / أمن وسلامة مدرسية' },
  { value: 'education_dept', label: 'رفع معاملة إدارية لإدارة التعليم' },
];

const PRIORITY_BADGE = {
  emergency: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  urgent: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
  normal: 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]',
};

const STATUS_BADGE = {
  in_progress: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  overdue: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  closed: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
};

export default function AdminTicketsWorkspace() {
  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({ all: 0, in_progress: 0, overdue: 0, closed: 0, emergency: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    category: 'maintenance',
    priority: 'normal',
    title: '',
    target_entity: '',
    reference_no: '',
    details: '',
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const pag = usePagination(tickets, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/admin-staff/tickets/records', {
        params: {
          status: statusFilter || undefined,
          category: categoryFilter || undefined,
          search: search || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setTickets(res.data.tickets || []);
      setCounts(res.data.counts || { all: 0, in_progress: 0, overdue: 0, closed: 0, emergency: 0 });
    } catch {
      showToast('تعذر تحميل سجل البلاغات.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchTickets, 180);
    return () => clearTimeout(t);
  }, [fetchTickets]);

  const handleStore = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.post('/admin-staff/tickets', form);
      showToast(res.data.message);
      setForm({
        category: 'maintenance',
        priority: 'normal',
        title: '',
        target_entity: '',
        reference_no: '',
        details: '',
      });
      setShowAdd(false);
      fetchTickets();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      showToast(firstErr || 'تعذر تسجيل البلاغ.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangeStatus = async (ticket, nextStatus) => {
    try {
      const res = await axios.put(`/admin-staff/tickets/${ticket.id}`, { status: nextStatus });
      showToast(res.data.message);
      fetchTickets();
    } catch {
      showToast('تعذر تحديث حالة البلاغ.', 'error');
    }
  };

  const handleDelete = async (ticket) => {
    if (!(await confirmDialog(`حذف البلاغ (${ticket.ticket_number})؟`))) return;
    try {
      await axios.delete(`/admin-staff/tickets/${ticket.id}`);
      showToast('تم حذف البلاغ بنجاح.');
      fetchTickets();
    } catch {
      showToast('تعذر حذف البلاغ.', 'error');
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
            سجل البلاغات والرفع الإداري والميداني للجهات المختصة
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            توثيق ومتابعة بلاغات الصيانة وانقطاع الخدمات والدعم الفني (نور/فارس/مدرستي) والأمن والسلامة وإدارة التعليم
          </p>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة سجل البلاغات A4</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>تسجيل بلاغ جديد</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <form
          onSubmit={handleStore}
          className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3 text-xs"
        >
          <div className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">تسجيل بلاغ / رفع معاملة جديدة</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>

            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            >
              <option value="normal">درجة الأهمية: عادي</option>
              <option value="urgent">درجة الأهمية: عاجل</option>
              <option value="emergency">درجة الأهمية: طارئ وعاجل جداً</option>
            </select>

            <input
              type="text"
              required
              placeholder="موضوع البلاغ أو العطل أو المعاملة *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <input
              type="text"
              placeholder="الجهة المرفوع لها (إدارة الصيانة، الدعم الفني، مكتب التعليم...)"
              value={form.target_entity}
              onChange={(e) => setForm({ ...form, target_entity: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <input
              type="text"
              placeholder="رقم البلاغ / التذكرة المرجعي (اختياري)"
              value={form.reference_no}
              onChange={(e) => setForm({ ...form, reference_no: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
            />

            <textarea
              rows={2}
              placeholder="تفاصيل إضافية وموقع العطل (اختياري)"
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              className="md:col-span-2 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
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
              {saving ? 'جاري التسجيل...' : 'تسجيل البلاغ في السجل'}
            </button>
          </div>
        </form>
      )}

      {/* Status Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2">
        {[
          { key: '', label: 'الكل', count: counts.all },
          { key: 'in_progress', label: 'قيد المتابعة', count: counts.in_progress },
          { key: 'overdue', label: 'متأخر', count: counts.overdue },
          { key: 'closed', label: 'تم الإغلاق', count: counts.closed },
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

      {/* Filters */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم البلاغ، الموضوع، الجهة، أو الرقم المرجعي..."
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

      {/* Tickets Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#5A6577]">جاري تحميل البلاغات...</div>
        ) : tickets.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ExclamationTriangleIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
            <p className="text-xs font-semibold text-[#5A6577]">لا توجد بلاغات مسجلة في هذه القائمة.</p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                  <th className="py-2.5 px-3 font-semibold">الرقم</th>
                  <th className="py-2.5 px-3 font-semibold">الموضوع والتصنيف</th>
                  <th className="py-2.5 px-3 font-semibold">الجهة / المرجع</th>
                  <th className="py-2.5 px-3 font-semibold">الأولوية</th>
                  <th className="py-2.5 px-3 font-semibold">التاريخ</th>
                  <th className="py-2.5 px-3 font-semibold">الحالة</th>
                  <th className="no-print py-2.5 px-3 font-semibold text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#1F3A5F] dark:text-[#93C5FD] whitespace-nowrap">
                      {t.ticket_number}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{t.title}</div>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{t.category_label}</div>
                      {t.details && (
                        <div className="mt-1 no-print">
                          <ContentModalButton
                            label="عرض البلاغ"
                            title={t.title}
                            subtitle={`${t.ticket_number} — ${t.category_label}`}
                            content={t.details}
                            metadata={[
                              { label: 'الجهة المرفوع لها', value: t.target_entity },
                              { label: 'الرقم المرجعي', value: t.reference_no },
                              { label: 'الأولوية', value: t.priority_label },
                              { label: 'الحالة', value: t.status_label },
                            ]}
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                      <div>{t.target_entity || '—'}</div>
                      {t.reference_no && <div className="font-mono text-[10.5px]">مرجع: {t.reference_no}</div>}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${PRIORITY_BADGE[t.priority] || PRIORITY_BADGE.normal}`}>
                        {t.priority_label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF] whitespace-nowrap">
                      {t.reported_at}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[t.status] || STATUS_BADGE.in_progress}`}>
                        {t.status_label}
                      </span>
                    </td>
                    <td className="no-print py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <select
                          value={t.status}
                          onChange={(e) => handleChangeStatus(t, e.target.value)}
                          className="px-2 py-1 rounded border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-[11px]"
                        >
                          <option value="in_progress">قيد المتابعة</option>
                          <option value="overdue">متأخر</option>
                          <option value="closed">تم الإغلاق</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDelete(t)}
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
            className="no-print"
          />
          </>
        )}
      </div>
    </div>
  );
}
