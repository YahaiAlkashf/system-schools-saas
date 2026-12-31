import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  BuildingStorefrontIcon,
  ChartBarIcon,
  PlusIcon,
  PrinterIcon,
  ReceiptPercentIcon,
  ScaleIcon,
  AdjustmentsHorizontalIcon,
  TrashIcon,
  WalletIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

function formatMoney(value) {
  const num = Number(value || 0);
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const TYPE_BADGE_MAP = {
  receipt: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  expense: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
  custody_advance: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
};

export default function FinanceOperationsWorkspace({
  schoolName = '',
  budgetCategories = [],
  transactionTypes = [],
  paymentMethods = [],
  vendorCategories = [],
}) {
  const [activeTab, setActiveTab] = useState('ledger');
  const [academicYear, setAcademicYear] = useState('1447-1448');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    total_allocated: 0,
    total_receipts: 0,
    total_expenses: 0,
    total_custody: 0,
    net_balance: 0,
  });
  const [budgetVsActual, setBudgetVsActual] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const transactionsPag = usePagination(transactions, 10);

  // Modals
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [allocDraft, setAllocDraft] = useState({});
  const [savingAlloc, setSavingAlloc] = useState(false);

  const [showTxModal, setShowTxModal] = useState(false);
  const [savingTx, setSavingTx] = useState(false);
  const [txForm, setTxForm] = useState({
    type: 'expense',
    budget_category: budgetCategories[0]?.value || 'operational',
    payment_method: paymentMethods[0]?.value || 'bank_transfer',
    amount: '',
    party_name: '',
    reference_no: '',
    description: '',
    transaction_date: new Date().toISOString().slice(0, 10),
  });

  const [showVendorModal, setShowVendorModal] = useState(false);
  const [savingVendor, setSavingVendor] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    name: '',
    category: vendorCategories[0]?.value || 'maintenance',
    contact_person: '',
    phone: '',
    contract_number: '',
    rating: 'ممتاز',
    notes: '',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/finance/operations/data', {
        params: {
          academic_year: academicYear,
          type: typeFilter || undefined,
          budget_category: categoryFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setSummary(data.summary);
      setBudgetVsActual(data.budget_vs_actual || []);
      setTransactions(data.transactions || []);
      setVendors(data.vendors || []);
    } catch {
      showToast('تعذّر تحميل البيانات المالية. يرجى المحاولة مرة أخرى.', 'error');
    } finally {
      setLoading(false);
    }
  }, [academicYear, typeFilter, categoryFilter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openAllocationsModal = () => {
    const draft = {};
    budgetCategories.forEach((c) => {
      const row = budgetVsActual.find((b) => b.category === c.value);
      draft[c.value] = row ? String(row.allocated) : '0';
    });
    setAllocDraft(draft);
    setShowAllocModal(true);
  };

  const handleSaveAllocations = async (e) => {
    e.preventDefault();
    setSavingAlloc(true);
    try {
      const allocations = budgetCategories.map((c) => ({
        category: c.value,
        allocated_amount: Number(allocDraft[c.value] || 0),
      }));
      const { data } = await axios.post('/principal/finance/operations/allocations', {
        academic_year: academicYear,
        allocations,
      });
      showToast(data.message || 'تم حفظ سقوف الموازنة بنجاح.');
      setShowAllocModal(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || 'تحقق من القيم المدخلة لسقوف الميزانية.';
      showToast(msg, 'error');
    } finally {
      setSavingAlloc(false);
    }
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    setSavingTx(true);
    try {
      const payload = {
        ...txForm,
        academic_year: academicYear,
        amount: Number(txForm.amount),
        budget_category: txForm.type === 'expense' ? txForm.budget_category : (txForm.budget_category || null),
      };
      const { data } = await axios.post('/principal/finance/operations/transactions', payload);
      showToast(data.message || 'تم تسجيل الحركة المالية بنجاح.');
      setShowTxModal(false);
      setTxForm({
        type: 'expense',
        budget_category: budgetCategories[0]?.value || 'operational',
        payment_method: paymentMethods[0]?.value || 'bank_transfer',
        amount: '',
        party_name: '',
        reference_no: '',
        description: '',
        transaction_date: new Date().toISOString().slice(0, 10),
      });
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || 'يرجى التحقق من جميع حقول السند المالي.';
      showToast(msg, 'error');
    } finally {
      setSavingTx(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذا السند المالي؟'))) return;
    try {
      const { data } = await axios.delete(`/principal/finance/operations/transactions/${id}`);
      showToast(data.message || 'تم حذف السند بنجاح.');
      fetchData();
    } catch {
      showToast('تعذّر حذف السند المالي.', 'error');
    }
  };

  const handleSaveVendor = async (e) => {
    e.preventDefault();
    setSavingVendor(true);
    try {
      const { data } = await axios.post('/principal/finance/operations/vendors', vendorForm);
      showToast(data.message || 'تم حفظ المورّد بنجاح.');
      setShowVendorModal(false);
      setVendorForm({
        name: '',
        category: vendorCategories[0]?.value || 'maintenance',
        contact_person: '',
        phone: '',
        contract_number: '',
        rating: 'ممتاز',
        notes: '',
      });
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || 'يرجى التحقق من بيانات المورّد.';
      showToast(msg, 'error');
    } finally {
      setSavingVendor(false);
    }
  };

  const handleDeleteVendor = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف ملف هذا المورّد؟'))) return;
    try {
      const { data } = await axios.delete(`/principal/finance/operations/vendors/${id}`);
      showToast(data.message || 'تم حذف المورّد بنجاح.');
      fetchData();
    } catch {
      showToast('تعذّر حذف المورّد.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            الميزانية والعمليات المالية والتشغيلية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — متابعة الموازنة التقديرية مقابل المنصرف الفعلي، السندات المالية، العُهد، والموردين.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
          >
            <option value="1447-1448">العام الدراسي 1447-1448</option>
            <option value="1446-1447">العام الدراسي 1446-1447</option>
            <option value="1448-1449">العام الدراسي 1448-1449</option>
          </select>

          <button
            type="button"
            onClick={openAllocationsModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] transition"
          >
            <AdjustmentsHorizontalIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>سقوف الميزانية</span>
          </button>

          <a
            href="/principal/finance/operations/export"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] transition"
          >
            <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>تصدير CSV</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] transition"
          >
            <PrinterIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>طباعة A4</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTxModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition"
          >
            <PlusIcon className="w-4 h-4" />
            <span>سند مالي جديد</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg text-xs font-semibold border ${
            feedback.kind === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الإيرادات (القبض)</span>
            <BanknotesIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {formatMoney(summary.total_receipts)} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي المصروفات</span>
            <ReceiptPercentIcon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {formatMoney(summary.total_expenses)} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي العُهد المالية</span>
            <WalletIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {formatMoney(summary.total_custody)} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">صافي الرصيد المتبقي</span>
            <ScaleIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          </div>
          <div
            className={`mt-2 text-xl font-bold tabular-nums ${
              summary.net_balance < 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#1B5E4B] dark:text-[#7AC7AE]'
            }`}
          >
            {formatMoney(summary.net_balance)} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
          </div>
        </div>
      </div>

      {/* Budget vs Actual Panel */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <ChartBarIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              الموازنة التقديرية مقابل المنصرف الفعلي ({academicYear})
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            إجمالي المخصصات المعتمدة: <strong className="text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">{formatMoney(summary.total_allocated)} ريال</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgetVsActual.map((item) => {
            const isOver = item.allocated > 0 && item.spent > item.allocated;
            const barColor = isOver
              ? 'bg-rose-500'
              : item.utilization_pct >= 80
              ? 'bg-amber-500'
              : 'bg-[#1B5E4B] dark:bg-[#2D8A6E]';

            return (
              <div
                key={item.category}
                className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">{item.label}</span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                      isOver
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                        : 'bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]'
                    }`}
                  >
                    {item.utilization_pct}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(100, item.utilization_pct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF] tabular-nums">
                  <span>المخصص: <strong className="text-[#1A202C] dark:text-[#ECEFF4]">{formatMoney(item.allocated)}</strong></span>
                  <span>المنصرف: <strong className="text-rose-600 dark:text-rose-400">{formatMoney(item.spent)}</strong></span>
                  <span>المتبقي: <strong className={item.remaining < 0 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-400'}>{formatMoney(item.remaining)}</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('ledger')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'ledger'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              السندات والحركات المالية ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vendors')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'vendors'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <BuildingStorefrontIcon className="w-4 h-4" />
              <span>الموردون والشركات المتعاقدة ({vendors.length})</span>
            </button>
          </div>

          {activeTab === 'vendors' && (
            <button
              type="button"
              onClick={() => setShowVendorModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition"
            >
              <PlusIcon className="w-4 h-4" />
              <span>إضافة مورّد / شركة</span>
            </button>
          )}
        </div>

        {/* Tab 1: Ledger */}
        {activeTab === 'ledger' && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث برقم السند، البيان، المستفيد، أو الفاتورة..."
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
              />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
              >
                <option value="">جميع أنواع السندات</option>
                {transactionTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
              >
                <option value="">جميع بنود الميزانية</option>
                {budgetCategories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                    <th className="py-2.5 px-3 font-bold">رقم السند</th>
                    <th className="py-2.5 px-3 font-bold">النوع</th>
                    <th className="py-2.5 px-3 font-bold">البند</th>
                    <th className="py-2.5 px-3 font-bold">البيان والجهة</th>
                    <th className="py-2.5 px-3 font-bold">طريقة الدفع</th>
                    <th className="py-2.5 px-3 font-bold">التاريخ</th>
                    <th className="py-2.5 px-3 font-bold">المبلغ (ريال)</th>
                    <th className="py-2.5 px-3 font-bold text-center print:hidden">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[#5A6577] dark:text-[#9AA3AF]">
                        جاري تحميل السجل المالي...
                      </td>
                    </tr>
                  ) : transactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[#5A6577] dark:text-[#9AA3AF]">
                        لا توجد حركات مالية مسجلة وفق الفلاتر الحالية.
                      </td>
                    </tr>
                  ) : (
                    transactionsPag.paginatedItems.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]">
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                          {tx.voucher_number}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${TYPE_BADGE_MAP[tx.type] || ''}`}>
                            {tx.type_label}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{tx.budget_category_label}</td>
                        <td className="py-2.5 px-3">
                          <ContentModalButton
                            label="عرض البيان"
                            title="البيان التفصيلي للسند"
                            subtitle={tx.voucher_number}
                            content={tx.description}
                            metadata={[
                              { label: 'رقم السند', value: tx.voucher_number },
                              { label: 'النوع', value: tx.type_label },
                              { label: 'البند', value: tx.budget_category_label },
                              { label: 'الجهة / المستفيد', value: tx.party_name },
                              { label: 'المرجع', value: tx.reference_no },
                              { label: 'التاريخ', value: tx.transaction_date },
                              { label: 'المبلغ', value: `${formatMoney(tx.amount)} ريال` },
                            ]}
                          />
                          {(tx.party_name || tx.reference_no) && (
                            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">
                              {[tx.party_name, tx.reference_no ? `مرجع: ${tx.reference_no}` : ''].filter(Boolean).join(' • ')}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{tx.payment_method_label}</td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1] tabular-nums">{tx.transaction_date}</td>
                        <td className="py-2.5 px-3 font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
                          {formatMoney(tx.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition"
                            title="حذف السند"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={transactionsPag.page}
              totalPages={transactionsPag.totalPages}
              totalItems={transactionsPag.totalItems}
              perPage={transactionsPag.perPage}
              onPageChange={transactionsPag.setPage}
            />
          </div>
        )}

        {/* Tab 2: Vendors */}
        {activeTab === 'vendors' && (
          <div className="p-5">
            {vendors.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                لم يتم تسجيل أي موردين أو شركات صيانة وتوريد بعد.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vendors.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{v.name}</h3>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                            {v.category_label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteVendor(v.id)}
                          className="p-1 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 print:hidden"
                          title="حذف المورّد"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF] space-y-1 pt-2">
                        {v.contact_person && <div>المسؤول: <strong className="text-[#1A202C] dark:text-[#ECEFF4]">{v.contact_person}</strong></div>}
                        {v.phone && <div>الجوال: <span className="font-mono text-[#1A202C] dark:text-[#ECEFF4]">{v.phone}</span></div>}
                        {v.contract_number && <div>رقم العقد: <span className="font-mono text-[#1A202C] dark:text-[#ECEFF4]">{v.contract_number}</span></div>}
                        {v.rating && <div>التقييم: <strong className="text-emerald-700 dark:text-emerald-400">{v.rating}</strong></div>}
                        {v.notes && <p className="text-[11px] pt-1">{v.notes}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal 1: Budget Allocations */}
      {showAllocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                تعديل سقوف الموازنة التقديرية ({academicYear})
              </h3>
              <button type="button" onClick={() => setShowAllocModal(false)} className="text-[#5A6577] hover:text-[#1A202C]">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAllocations} className="p-5 space-y-3">
              {budgetCategories.map((c) => (
                <div key={c.value} className="flex items-center justify-between gap-3">
                  <label className="text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{c.label}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={allocDraft[c.value] ?? '0'}
                    onChange={(e) => setAllocDraft((prev) => ({ ...prev, [c.value]: e.target.value }))}
                    className="w-40 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 text-left font-mono focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setShowAllocModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingAlloc}
                  className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingAlloc ? 'جاري الحفظ...' : 'حفظ السقوف'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: New Transaction */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">تسجيل سند / حركة مالية جديدة</h3>
              <button type="button" onClick={() => setShowTxModal(false)} className="text-[#5A6577] hover:text-[#1A202C]">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTransaction} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">نوع الحركة *</label>
                  <select
                    required
                    value={txForm.type}
                    onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {transactionTypes.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                    بند الميزانية {txForm.type === 'expense' ? '*' : '(اختياري)'}
                  </label>
                  <select
                    required={txForm.type === 'expense'}
                    value={txForm.budget_category}
                    onChange={(e) => setTxForm({ ...txForm, budget_category: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {txForm.type !== 'expense' && <option value="">— بدون بند محدد —</option>}
                    {budgetCategories.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">المبلغ (ريال) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">طريقة الدفع *</label>
                  <select
                    required
                    value={txForm.payment_method}
                    onChange={(e) => setTxForm({ ...txForm, payment_method: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {paymentMethods.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الجهة / المستفيد</label>
                  <input
                    type="text"
                    value={txForm.party_name}
                    onChange={(e) => setTxForm({ ...txForm, party_name: e.target.value })}
                    placeholder="مثال: مؤسسة الصيانة الحديثة"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">التاريخ *</label>
                  <input
                    type="date"
                    required
                    value={txForm.transaction_date}
                    onChange={(e) => setTxForm({ ...txForm, transaction_date: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">رقم الفاتورة / المرجع</label>
                <input
                  type="text"
                  value={txForm.reference_no}
                  onChange={(e) => setTxForm({ ...txForm, reference_no: e.target.value })}
                  placeholder="INV-2026-001"
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">البيان التفصيلي *</label>
                <textarea
                  rows={2}
                  required
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  placeholder="وصف واضح للحركة المالية أو الغرض من الصرف / القبض..."
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingTx}
                  className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingTx ? 'جاري التسجيل...' : 'اعتماد وتسجيل السند'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: New Vendor */}
      {showVendorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إضافة مورّد / شركة متعاقدة</h3>
              <button type="button" onClick={() => setShowVendorModal(false)} className="text-[#5A6577] hover:text-[#1A202C]">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveVendor} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">اسم المورّد / الشركة *</label>
                  <input
                    type="text"
                    required
                    value={vendorForm.name}
                    onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">التصنيف *</label>
                  <select
                    required
                    value={vendorForm.category}
                    onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {vendorCategories.map((vc) => (
                      <option key={vc.value} value={vc.value}>{vc.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">اسم المسؤول</label>
                  <input
                    type="text"
                    value={vendorForm.contact_person}
                    onChange={(e) => setVendorForm({ ...vendorForm, contact_person: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">رقم التواصل</label>
                  <input
                    type="text"
                    value={vendorForm.phone}
                    onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">رقم العقد / السجل</label>
                  <input
                    type="text"
                    value={vendorForm.contract_number}
                    onChange={(e) => setVendorForm({ ...vendorForm, contract_number: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">التقييم</label>
                  <select
                    value={vendorForm.rating}
                    onChange={(e) => setVendorForm({ ...vendorForm, rating: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    <option value="ممتاز">ممتاز</option>
                    <option value="جيد جداً">جيد جداً</option>
                    <option value="جيد">جيد</option>
                    <option value="تحت المراجعة">تحت المراجعة</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">ملاحظات</label>
                <textarea
                  rows={2}
                  value={vendorForm.notes}
                  onChange={(e) => setVendorForm({ ...vendorForm, notes: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingVendor}
                  className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingVendor ? 'جاري الحفظ...' : 'حفظ المورّد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
