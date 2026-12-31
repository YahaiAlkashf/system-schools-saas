import { useMemo, useState } from 'react';
import axios from 'axios';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import {
  ArrowPathIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PowerIcon,
} from '@heroicons/react/24/outline';
import EditSubscriptionModal from './EditSubscriptionModal';

const FILTERS = [
  { id: 'all', label: 'الكل' },
  { id: 'active', label: 'نشطة' },
  { id: 'expiring_soon', label: 'تنتهي خلال 30 يوم' },
  { id: 'expired', label: 'منتهية' },
  { id: 'inactive', label: 'معطّلة' },
];

export default function SubscriptionsWorkspace({ initialData }) {
  const [data, setData] = useState(initialData);
  const [defaultPriceInput, setDefaultPriceInput] = useState(
    String(initialData.default_annual_price ?? 1500)
  );
  const [savingDefaultPrice, setSavingDefaultPrice] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingSchool, setEditingSchool] = useState(null);
  const [savingSchool, setSavingSchool] = useState(false);
  const [modalError, setModalError] = useState('');
  const [busySchoolId, setBusySchoolId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const handleSaveDefaultPrice = async (e) => {
    e.preventDefault();
    setSavingDefaultPrice(true);
    try {
      const res = await axios.put('/super-admin/subscriptions/default-price', {
        default_annual_price: Number(defaultPriceInput),
      });
      setData(res.data.data);
      setDefaultPriceInput(String(res.data.data.default_annual_price));
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      showToast('error', firstErr || err.response?.data?.message || 'تعذر تحديث السعر الافتراضي.');
    } finally {
      setSavingDefaultPrice(false);
    }
  };

  const handleSaveSchool = async (schoolId, payload) => {
    setSavingSchool(true);
    setModalError('');
    try {
      const res = await axios.put(`/super-admin/subscriptions/${schoolId}`, payload);
      setData(res.data.data);
      setEditingSchool(null);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setModalError(firstErr || err.response?.data?.message || 'تعذر حفظ بيانات الاشتراك.');
    } finally {
      setSavingSchool(false);
    }
  };

  const handleRenewYear = async (school) => {
    setBusySchoolId(school.id);
    try {
      const res = await axios.post(`/super-admin/subscriptions/${school.id}/renew`);
      setData(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر تجديد الاشتراك.');
    } finally {
      setBusySchoolId(null);
    }
  };

  const handleToggle = async (school) => {
    setBusySchoolId(school.id);
    try {
      const res = await axios.patch(`/super-admin/subscriptions/${school.id}/toggle`);
      setData(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر تغيير حالة الاشتراك.');
    } finally {
      setBusySchoolId(null);
    }
  };

  const filteredSchools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data.schools || []).filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.city.toLowerCase().includes(q) && !s.code.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === 'active') return s.subscription_status === 'active';
      if (filter === 'expired') return s.subscription_status === 'expired';
      if (filter === 'inactive') return s.subscription_status === 'inactive';
      if (filter === 'expiring_soon') {
        return s.subscription_status === 'active' && s.days_remaining !== null && s.days_remaining <= 30;
      }
      return true;
    });
  }, [data.schools, search, filter]);

  const pag = usePagination(filteredSchools, 10);

  const stats = data.stats || {};

  const renderStatusBadge = (s) => {
    if (s.subscription_status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1B5E4B] dark:bg-[#7AC7AE]" />
          نشط
        </span>
      );
    }
    if (s.subscription_status === 'expired') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5] text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
          منتهي
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        غير مفعّل
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            إدارة الاشتراكات السنوية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            تحديد سعر الاشتراك السنوي، متابعة تواريخ الانتهاء، والتجديد أو الإيقاف الفوري للمدارس.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الاشتراكات النشطة</div>
            <div className="text-xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1 font-mono">
              {Number(stats.active_annual_revenue || 0).toLocaleString('en-US')} ر.س
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <BanknotesIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">المدارس المفعّلة</div>
            <div className="text-xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-1 font-mono">
              {stats.active_count || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">تنتهي خلال 30 يوم</div>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1 font-mono">
              {stats.expiring_soon_count || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <ClockIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">منتهية أو معطّلة</div>
            <div className="text-xl font-extrabold text-[#B91C1C] dark:text-[#FCA5A5] mt-1 font-mono">
              {stats.inactive_or_expired_count || 0}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center">
            <ExclamationTriangleIcon className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Default Annual Price Settings Card */}
      <form
        onSubmit={handleSaveDefaultPrice}
        className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            السعر الافتراضي للاشتراك السنوي للمنصة
          </div>
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            يُطبّق تلقائياً عند تجديد أو ترقية أي مدرسة جديدة (ويمكن تخصيص سعر مختلف لكل مدرسة من الجدول أدناه).
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={defaultPriceInput}
            onChange={(e) => setDefaultPriceInput(e.target.value)}
            className="w-32 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono font-bold"
          />
          <span className="text-xs font-semibold text-[#5A6577]">ر.س / سنوياً</span>
          <button
            type="submit"
            disabled={savingDefaultPrice}
            className="px-3.5 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {savingDefaultPrice ? 'جاري الحفظ...' : 'حفظ السعر'}
          </button>
        </div>
      </form>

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

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المدرسة أو المدينة أو الرمز..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                filter === f.id
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#EEF5F2]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold">
                <th className="py-3 px-4">المدرسة</th>
                <th className="py-3 px-4">السعر السنوي</th>
                <th className="py-3 px-4">تاريخ البداية</th>
                <th className="py-3 px-4">تاريخ نهاية الاشتراك</th>
                <th className="py-3 px-4">الحالة</th>
                <th className="py-3 px-4 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {filteredSchools.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#7A869A]">
                    لا توجد مدارس مطابقة لمعايير البحث الحالية.
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((s) => {
                  const busy = busySchoolId === s.id;
                  return (
                    <tr key={s.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{s.name}</div>
                        <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                          {s.code} • {s.city} • {s.users_count} حساب
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
                        {Number(s.effective_price).toLocaleString('en-US')} ر.س
                        {s.subscription_price === null && (
                          <span className="block text-[10px] font-sans font-normal text-[#7A869A]">
                            (السعر الافتراضي)
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-[#4A5568] dark:text-[#CBD5E1]">
                        {s.subscription_starts_at || '—'}
                      </td>

                      <td className="py-3 px-4">
                        {s.subscription_ends_at ? (
                          <div>
                            <div className="font-mono font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                              {s.subscription_ends_at}
                            </div>
                            <div
                              className={`text-[10.5px] font-semibold ${
                                s.days_remaining < 0
                                  ? 'text-[#B91C1C]'
                                  : s.days_remaining <= 30
                                  ? 'text-amber-600'
                                  : 'text-[#1B5E4B] dark:text-[#7AC7AE]'
                              }`}
                            >
                              {s.days_remaining < 0
                                ? `منتهي منذ ${Math.abs(s.days_remaining)} يوم`
                                : s.days_remaining === 0
                                ? 'ينتهي اليوم'
                                : `متبقي ${s.days_remaining} يوم`}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#7A869A]">مفتوح (غير محدد)</span>
                        )}
                      </td>

                      <td className="py-3 px-4">{renderStatusBadge(s)}</td>

                      <td className="py-3 px-4 text-left">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRenewYear(s)}
                            title="تجديد لمدة سنة وتفعيل الاشتراك"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#1B5E4B] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <ArrowPathIcon className="w-3.5 h-3.5" />
                            <span>تجديد سنة</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setModalError('');
                              setEditingSchool(s);
                            }}
                            title="تعديل السعر والتاريخ"
                            className="p-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#F7F8FA] cursor-pointer"
                          >
                            <PencilSquareIcon className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggle(s)}
                            title={s.is_active ? 'إيقاف الاشتراك' : 'تفعيل الاشتراك'}
                            className={`p-1.5 rounded-md border cursor-pointer transition-colors disabled:opacity-50 ${
                              s.is_active
                                ? 'border-amber-200 dark:border-amber-800 text-amber-600 hover:bg-amber-600 hover:text-white'
                                : 'border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] hover:bg-[#1B5E4B] hover:text-white'
                            }`}
                          >
                            <PowerIcon className="w-4 h-4" />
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

      <EditSubscriptionModal
        school={editingSchool}
        defaultPrice={data.default_annual_price}
        saving={savingSchool}
        error={modalError}
        onSave={handleSaveSchool}
        onClose={() => setEditingSchool(null)}
      />
    </div>
  );
}
