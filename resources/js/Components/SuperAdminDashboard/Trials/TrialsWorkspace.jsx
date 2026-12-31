import { confirmDialog } from '../../../Context/ConfirmContext';
import { useMemo, useState } from 'react';
import axios from 'axios';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import {
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import CreateTrialModal from './CreateTrialModal';
import ExtendTrialModal from './ExtendTrialModal';

export default function TrialsWorkspace({ initialData }) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const [extendingSchool, setExtendingSchool] = useState(null);
  const [extending, setExtending] = useState(false);
  const [extendError, setExtendError] = useState('');

  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const handleCreate = async (payload) => {
    setCreating(true);
    setCreateError('');
    try {
      const res = await axios.post('/super-admin/trials', payload);
      setData(res.data.data);
      setShowCreate(false);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setCreateError(firstErr || err.response?.data?.message || 'تعذر إنشاء المدرسة التجريبية.');
    } finally {
      setCreating(false);
    }
  };

  const handleExtend = async (schoolId, payload) => {
    setExtending(true);
    setExtendError('');
    try {
      const res = await axios.put(`/super-admin/trials/${schoolId}/extend`, payload);
      setData(res.data.data);
      setExtendingSchool(null);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setExtendError(firstErr || err.response?.data?.message || 'تعذر تمديد فترة التجربة.');
    } finally {
      setExtending(false);
    }
  };

  const handleConvertToPaid = async (school) => {
    const price = data.default_annual_price ?? 1500;
    if (!(await confirmDialog(`هل تريد ترقية (${school.name}) إلى اشتراك سنوي رسمي بسعر ${price} ر.س لمدة سنة؟`)) {
      return;
    }
    setBusyId(school.id);
    try {
      const res = await axios.post(`/super-admin/trials/${school.id}/convert`, {
        subscription_price: price,
      });
      setData(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر ترقية المدرسة.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (school) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف الحساب التجريبي (${school.name}) وجميع بياناته نهائياً؟`)) {
      return;
    }
    setBusyId(school.id);
    try {
      const res = await axios.delete(`/super-admin/trials/${school.id}`);
      setData(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر حذف المدرسة التجريبية.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredTrials = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.trials || [];
    return (data.trials || []).filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        (t.principal?.name || '').toLowerCase().includes(q) ||
        (t.principal?.email || '').toLowerCase().includes(q)
    );
  }, [data.trials, search]);

  const pag = usePagination(filteredTrials, 10);

  const stats = data.stats || {};

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            إدارة الحسابات التجريبية (Demo Schools)
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            إنشاء مدارس تجريبية معبأة ببيانات واقعية تلقائياً (عدا المدير) بمدة محددة تتعطل تلقائياً عند انتهائها.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateError('');
            setShowCreate(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إضافة مدرسة تجريبية</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الحسابات التجريبية</div>
            <div className="text-xl font-extrabold text-[#1F3A5F] dark:text-[#93C5FD] mt-1 font-mono">
              {stats.total_trials || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD] flex items-center justify-center">
            <SparklesIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">تجارب نشطة حالياً</div>
            <div className="text-xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1 font-mono">
              {stats.active_trials || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">تجارب منتهية / معطّلة</div>
            <div className="text-xl font-extrabold text-[#B91C1C] dark:text-[#FCA5A5] mt-1 font-mono">
              {stats.expired_trials || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center">
            <ExclamationTriangleIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-md text-xs font-semibold border ${
            toast.type === 'success'
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#B7DFCF] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
        <div className="relative max-w-md">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المدرسة أو المدير أو البريد..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      {/* Trials Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold">
                <th className="py-3 px-4">المدرسة التجريبية</th>
                <th className="py-3 px-4">حساب المدير</th>
                <th className="py-3 px-4">تاريخ انتهاء التجربة</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {filteredTrials.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    لا توجد مدارس تجريبية حالياً. اضغط على «إضافة مدرسة تجريبية» بالأعلى للبدء.
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((t) => {
                  const busy = busyId === t.id;
                  const isActive = t.subscription_status === 'active';
                  return (
                    <tr key={t.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{t.name}</div>
                        <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                          {t.code} • {t.city} • {t.users_count} منسوب • {t.students_count} طالب
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {t.principal ? (
                          <div>
                            <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{t.principal.name}</div>
                            <div className="text-[11px] font-mono text-[#5A6577] dark:text-[#9AA3AF]">
                              {t.principal.email}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#7A869A]">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                          {t.subscription_ends_at || '—'}
                        </div>
                        {t.days_remaining !== null && (
                          <div
                            className={`text-[10.5px] font-semibold ${
                              t.days_remaining < 0
                                ? 'text-[#B91C1C]'
                                : t.days_remaining <= 2
                                ? 'text-amber-600'
                                : 'text-[#1B5E4B] dark:text-[#7AC7AE]'
                            }`}
                          >
                            {t.days_remaining < 0
                              ? `منتهية منذ ${Math.abs(t.days_remaining)} يوم`
                              : t.days_remaining === 0
                              ? 'تنتهي اليوم'
                              : `متبقي ${t.days_remaining} يوم`}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1B5E4B]" />
                            تجربة نشطة
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
                            منتهية
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-left">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setExtendError('');
                              setExtendingSchool(t);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F7F8FA] text-[11px] font-semibold cursor-pointer"
                          >
                            <ClockIcon className="w-3.5 h-3.5" />
                            <span>تمديد</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleConvertToPaid(t)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#1B5E4B] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <ArrowTrendingUpIcon className="w-3.5 h-3.5" />
                            <span>ترقية لاشتراك سنوي</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(t)}
                            title="حذف الحساب التجريبي"
                            className="p-1.5 rounded-md text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer disabled:opacity-50"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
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

      <CreateTrialModal
        open={showCreate}
        saving={creating}
        error={createError}
        onCreate={handleCreate}
        onClose={() => setShowCreate(false)}
      />

      <ExtendTrialModal
        school={extendingSchool}
        saving={extending}
        error={extendError}
        onExtend={handleExtend}
        onClose={() => setExtendingSchool(null)}
      />
    </div>
  );
}
