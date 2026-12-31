import { useCallback, useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import axios from 'axios';
import QRCode from 'qrcode';
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  DocumentTextIcon,
  PlusIcon,
  PrinterIcon,
  ReceiptPercentIcon,
  SparklesIcon,
  Squares2X2Icon,
  TagIcon,
  TrashIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

function formatMoney(v) {
  return Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const INV_BADGE = {
  draft: 'bg-slate-100 text-slate-700',
  issued: 'bg-sky-100 text-sky-700',
  paid: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-700',
};

export default function CommerceWorkspace({
  schools = [],
  billingCycles = [],
  discountTypes = [],
  invoiceStatuses = [],
}) {
  const [activeTab, setActiveTab] = useState('invoices');
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    active_plans: 0,
    active_coupons: 0,
    paid_revenue: 0,
    vat_collected: 0,
    affiliates_count: 0,
  });
  const [plans, setPlans] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [affiliates, setAffiliates] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const invoicesPag = usePagination(invoices, 10);
  const couponsPag = usePagination(coupons, 10);
  const affiliatesPag = usePagination(affiliates, 10);

  // Modals
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planForm, setPlanForm] = useState({
    name: '',
    billing_cycle: 'annual',
    price: 2499,
    max_students: 1500,
    ai_monthly_limit: 120,
    features_text: 'جميع الأدوار الإدارية\n88 نموذجاً رسمياً\nالتقويم الذاتي ETEC',
    is_featured: false,
  });

  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState({
    subscription_plan_id: '',
    code: '',
    discount_type: 'percentage',
    discount_value: 15,
    max_uses: 100,
    expires_at: '',
  });

  const [showAffModal, setShowAffModal] = useState(false);
  const [affForm, setAffForm] = useState({
    name: '',
    phone: '',
    email: '',
    referral_code: '',
    commission_pct: 10,
  });

  const [showInvModal, setShowInvModal] = useState(false);
  const [invForm, setInvForm] = useState({
    school_id: schools[0]?.id ? String(schools[0].id) : '',
    plan_id: '',
    subtotal: 2499,
    coupon_code: '',
    affiliate_code: '',
    vat_rate: 15,
    status: 'issued',
    issued_at: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const [printInv, setPrintInv] = useState(null);
  const [zatcaQrUrl, setZatcaQrUrl] = useState('');

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/super-admin/commerce/data');
      setSummary(data.summary || {});
      setPlans(data.plans || []);
      setCoupons(data.coupons || []);
      setAffiliates(data.affiliates || []);
      setInvoices(data.invoices || []);
    } catch {
      showToast('تعذّر تحميل بيانات المركز التجاري.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSeedPlans = async () => {
    try {
      const { data } = await axios.post('/super-admin/commerce/seed-plans');
      showToast(data.message || 'تمت تهيئة الباقات.');
      fetchData();
    } catch {
      showToast('تعذّر التهيئة.', 'error');
    }
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    try {
      const features = planForm.features_text.split('\n').map((s) => s.trim()).filter(Boolean);
      const { data } = await axios.post('/super-admin/commerce/plans', { ...planForm, features });
      showToast(data.message);
      setShowPlanModal(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الباقة.', 'error');
    }
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/super-admin/commerce/coupons', couponForm);
      showToast(data.message);
      setShowCouponModal(false);
      setCouponForm({ subscription_plan_id: '', code: '', discount_type: 'percentage', discount_value: 15, max_uses: 100, expires_at: '' });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من كود الخصم.', 'error');
    }
  };

  const handleSaveAffiliate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/super-admin/commerce/affiliates', affForm);
      showToast(data.message);
      setShowAffModal(false);
      setAffForm({ name: '', phone: '', email: '', referral_code: '', commission_pct: 10 });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات المسوّق.', 'error');
    }
  };

  const handleSaveInvoice = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/super-admin/commerce/invoices', {
        ...invForm,
        school_id: Number(invForm.school_id),
        plan_id: invForm.plan_id ? Number(invForm.plan_id) : null,
        subtotal: Number(invForm.subtotal),
        vat_rate: Number(invForm.vat_rate || 15),
      });
      showToast(data.message);
      setShowInvModal(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الفاتورة.', 'error');
    }
  };

  const openZatcaInvoice = async (inv) => {
    setPrintInv(inv);
    try {
      const url = await QRCode.toDataURL(inv.zatca_qr_base64 || inv.invoice_number, { width: 160, margin: 1 });
      setZatcaQrUrl(url);
    } catch {
      setZatcaQrUrl('');
    }
  };

  const updateInvStatus = async (id, status) => {
    try {
      await axios.patch(`/super-admin/commerce/invoices/${id}/status`, { status });
      fetchData();
    } catch {
      showToast('تعذّر تحديث الحالة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            المركز التجاري والفوترة الإلكترونية (ZATCA) والمسوّقون
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            إدارة باقات الاشتراك المتعددة، أكواد الخصم، فواتير ضريبة القيمة المضافة 15% برمز ZATCA QR، والمسوّقين بالعمولة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a href="/super-admin/commerce/invoices/export" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold">
            <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B]" />
            <span>تصدير الفواتير CSV</span>
          </a>
          <button type="button" onClick={() => setShowInvModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
            <PlusIcon className="w-4 h-4" />
            <span>إصدار فاتورة ZATCA</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="flex justify-between text-xs font-semibold text-[#5A6577]">
            <span>الإيرادات المحصّلة (المدفوعة)</span>
            <BanknotesIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{formatMoney(summary.paid_revenue)} <span className="text-xs font-normal">ريال</span></div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="flex justify-between text-xs font-semibold text-[#5A6577]">
            <span>ضريبة القيمة المضافة (15%)</span>
            <ReceiptPercentIcon className="w-5 h-5 text-sky-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{formatMoney(summary.vat_collected)} <span className="text-xs font-normal">ريال</span></div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="flex justify-between text-xs font-semibold text-[#5A6577]">
            <span>الباقات النشطة / الكوبونات</span>
            <TagIcon className="w-5 h-5 text-[#1B5E4B]" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{summary.active_plans} / {summary.active_coupons}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="flex justify-between text-xs font-semibold text-[#5A6577]">
            <span>المسوّقون بالعمولة</span>
            <UsersIcon className="w-5 h-5 text-amber-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{summary.affiliates_count}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'invoices', label: `فواتير ZATCA (${invoices.length})`, icon: DocumentTextIcon },
              { id: 'plans', label: `باقات الاشتراك (${plans.length})`, icon: Squares2X2Icon },
              { id: 'coupons', label: `أكواد الخصم (${coupons.length})`, icon: TagIcon },
              { id: 'affiliates', label: `المسوّقون بالعمولة (${affiliates.length})`, icon: UsersIcon },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold ${activeTab === t.id ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            {activeTab === 'plans' && (
              <button type="button" onClick={() => setShowPlanModal(true)} className="px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">+ باقة جديدة</button>
            )}
            {activeTab === 'coupons' && (
              <button type="button" onClick={() => setShowCouponModal(true)} className="px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">+ كود خصم</button>
            )}
            {activeTab === 'affiliates' && (
              <button type="button" onClick={() => setShowAffModal(true)} className="px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">+ تسجيل مسوّق</button>
            )}
          </div>
        </div>

        {/* Tab 1: Invoices */}
        {activeTab === 'invoices' && (
          <>
            <div className="p-5 overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2.5 px-3">رقم الفاتورة</th>
                    <th className="py-2.5 px-3">المدرسة / الباقة</th>
                    <th className="py-2.5 px-3">قبل الضريبة</th>
                    <th className="py-2.5 px-3">الخصم</th>
                    <th className="py-2.5 px-3">ضريبة 15%</th>
                    <th className="py-2.5 px-3">الإجمالي</th>
                    <th className="py-2.5 px-3">الحالة</th>
                    <th className="py-2.5 px-3 text-center">ZATCA / حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr><td colSpan={8} className="py-8 text-center text-[#5A6577]">جاري التحميل...</td></tr>
                  ) : invoices.length === 0 ? (
                    <tr><td colSpan={8} className="py-8 text-center text-[#5A6577]">لا توجد فواتير ضريبية بعد.</td></tr>
                  ) : (
                    invoicesPag.paginatedItems.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1B5E4B]">{inv.invoice_number}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold">{inv.school_name}</div>
                          <div className="text-[11px] text-[#5A6577]">{inv.plan_name}</div>
                        </td>
                        <td className="py-2.5 px-3 tabular-nums">{formatMoney(inv.subtotal)}</td>
                        <td className="py-2.5 px-3 tabular-nums text-emerald-700">{formatMoney(inv.discount_amount)}</td>
                        <td className="py-2.5 px-3 tabular-nums">{formatMoney(inv.vat_amount)}</td>
                        <td className="py-2.5 px-3 font-extrabold tabular-nums">{formatMoney(inv.total_amount)}</td>
                        <td className="py-2.5 px-3">
                          <select
                            value={inv.status}
                            onChange={(e) => updateInvStatus(inv.id, e.target.value)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${INV_BADGE[inv.status] || ''}`}
                          >
                            {invoiceStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => openZatcaInvoice(inv)} className="px-2 py-1 rounded bg-[#EEF5F2] text-[#1B5E4B] font-bold text-[11px]">
                              طباعة QR
                            </button>
                            <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف الفاتورة رقم ${inv.invoice_number || inv.id}؟`))) return; await axios.delete(`/super-admin/commerce/invoices/${inv.id}`); fetchData(); }} className="text-rose-600 p-1">
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={invoicesPag.page}
              totalPages={invoicesPag.totalPages}
              totalItems={invoicesPag.totalItems}
              perPage={invoicesPag.perPage}
              onPageChange={invoicesPag.setPage}
            />
          </>
        )}

        {/* Tab 2: Plans */}
        {activeTab === 'plans' && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((p) => (
              <div key={p.id} className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${p.is_featured ? 'border-[#1B5E4B] ring-1 ring-[#1B5E4B]' : ''}`}>
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B]">{p.billing_cycle_label}</span>
                    <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف باقة "${p.name}"؟`))) return; await axios.delete(`/super-admin/commerce/plans/${p.id}`); fetchData(); }} className="text-rose-600">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold">{p.name}</h3>
                  <div className="text-2xl font-extrabold text-[#1B5E4B] tabular-nums">{formatMoney(p.price)} <span className="text-xs font-normal">ريال</span></div>
                  <div className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded inline-block">
                    حد الذكاء الاصطناعي: {p.ai_monthly_limit === 0 ? 'غير محدود' : `${p.ai_monthly_limit} طلب / شهرياً`}
                  </div>
                  <ul className="text-xs text-[#5A6577] space-y-1 list-disc list-inside">
                    {(p.features || []).map((f, i) => <li key={i}>{f}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Coupons */}
        {activeTab === 'coupons' && (
          <>
            <div className="p-5 overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2 px-3">الكود</th>
                    <th className="py-2 px-3">الباقة المرتبطة</th>
                    <th className="py-2 px-3">النوع</th>
                    <th className="py-2 px-3">القيمة</th>
                    <th className="py-2 px-3">الاستخدام</th>
                    <th className="py-2 px-3">الحالة</th>
                    <th className="py-2 px-3 text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {couponsPag.paginatedItems.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 px-3 font-mono font-extrabold text-[#1B5E4B]">{c.code}</td>
                      <td className="py-2 px-3 text-xs">{c.plan_name || 'جميع الباقات'}</td>
                      <td className="py-2 px-3">{c.discount_type_label}</td>
                      <td className="py-2 px-3 font-mono font-bold">{c.discount_value}</td>
                      <td className="py-2 px-3 tabular-nums">{c.used_count} / {c.max_uses}</td>
                      <td className="py-2 px-3">
                        <button type="button" onClick={async () => { await axios.patch(`/super-admin/commerce/coupons/${c.id}/toggle`); fetchData(); }} className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {c.is_active ? 'مفعّل' : 'موقوف'}
                        </button>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف كوبون الخصم "${c.code}"؟`))) return; await axios.delete(`/super-admin/commerce/coupons/${c.id}`); fetchData(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={couponsPag.page}
              totalPages={couponsPag.totalPages}
              totalItems={couponsPag.totalItems}
              perPage={couponsPag.perPage}
              onPageChange={couponsPag.setPage}
            />
          </>
        )}

        {/* Tab 4: Affiliates */}
        {activeTab === 'affiliates' && (
          <>
            <div className="p-5 overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2 px-3">المسوّق</th>
                    <th className="py-2 px-3">كود الإحالة</th>
                    <th className="py-2 px-3">العمولة (%)</th>
                    <th className="py-2 px-3">الإحالات</th>
                    <th className="py-2 px-3">إجمالي الأرباح</th>
                    <th className="py-2 px-3 text-center">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {affiliatesPag.paginatedItems.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 px-3 font-bold">{a.name}</td>
                      <td className="py-2 px-3 font-mono font-bold text-[#1B5E4B]">{a.referral_code}</td>
                      <td className="py-2 px-3 font-mono">{a.commission_pct}%</td>
                      <td className="py-2 px-3 tabular-nums">{a.referrals_count}</td>
                      <td className="py-2 px-3 font-bold text-emerald-700 tabular-nums">{formatMoney(a.total_earned)} ريال</td>
                      <td className="py-2 px-3 text-center">
                        <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف المسوّق "${a.name}"؟`))) return; await axios.delete(`/super-admin/commerce/affiliates/${a.id}`); fetchData(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={affiliatesPag.page}
              totalPages={affiliatesPag.totalPages}
              totalItems={affiliatesPag.totalItems}
              perPage={affiliatesPag.perPage}
              onPageChange={affiliatesPag.setPage}
            />
          </>
        )}
      </div>

      {/* Modal: Issue ZATCA Invoice */}
      {showInvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border shadow-xl overflow-hidden">
            <div className="flex justify-between items-center px-5 py-3.5 border-b">
              <h3 className="text-sm font-bold">إصدار فاتورة ضريبية (ZATCA 15%)</h3>
              <button type="button" onClick={() => setShowInvModal(false)}><XMarkIcon className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveInvoice} className="p-5 space-y-3">
              <select required value={invForm.school_id} onChange={(e) => setInvForm({ ...invForm, school_id: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs">
                <option value="">— اختر المدرسة —</option>
                {schools.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.city})</option>)}
              </select>
              <select
                value={invForm.plan_id}
                onChange={(e) => {
                  const p = plans.find((x) => String(x.id) === e.target.value);
                  setInvForm({ ...invForm, plan_id: e.target.value, subtotal: p ? p.price : invForm.subtotal });
                }}
                className="w-full rounded-lg border px-3 py-2 text-xs"
              >
                <option value="">— باقة اختيارية —</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.price} ريال)</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.01" required placeholder="المبلغ قبل الضريبة *" value={invForm.subtotal} onChange={(e) => setInvForm({ ...invForm, subtotal: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono" />
                <input type="text" placeholder="كود خصم (اختياري)" value={invForm.coupon_code} onChange={(e) => setInvForm({ ...invForm, coupon_code: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono uppercase" />
                <input type="text" placeholder="كود المسوّق (اختياري)" value={invForm.affiliate_code} onChange={(e) => setInvForm({ ...invForm, affiliate_code: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono uppercase" />
                <input type="date" value={invForm.issued_at} onChange={(e) => setInvForm({ ...invForm, issued_at: e.target.value })} className="rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowInvModal(false)} className="px-4 py-2 rounded-lg border text-xs">إلغاء</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">إصدار الفاتورة</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Plan */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-md rounded-xl bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold">إضافة باقة اشتراك</h3>
            <form onSubmit={handleSavePlan} className="space-y-3">
              <input type="text" required placeholder="اسم الباقة *" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={planForm.billing_cycle} onChange={(e) => setPlanForm({ ...planForm, billing_cycle: e.target.value })} className="rounded-lg border px-3 py-2 text-xs">
                  {billingCycles.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
                <input type="number" step="0.01" required placeholder="السعر *" value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono" />
              </div>
              <input type="number" min="0" placeholder="حد الذكاء الاصطناعي الشهري (0 = غير محدود)" value={planForm.ai_monthly_limit} onChange={(e) => setPlanForm({ ...planForm, ai_monthly_limit: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2 text-xs font-mono" />
              <textarea rows={3} placeholder="المزايا (كل ميزة بسطر)" value={planForm.features_text} onChange={(e) => setPlanForm({ ...planForm, features_text: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowPlanModal(false)} className="px-3 py-1.5 border rounded-lg text-xs">إلغاء</button>
                <button type="submit" className="px-3 py-1.5 bg-[#1B5E4B] text-white rounded-lg text-xs font-bold">حفظ الباقة</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Coupon */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-md rounded-xl bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold">إنشاء كود خصم</h3>
            <form onSubmit={handleSaveCoupon} className="space-y-3">
              <input type="text" required placeholder="الكود (مثال: SCHOOL20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs font-mono uppercase" />
              <select value={couponForm.subscription_plan_id} onChange={(e) => setCouponForm({ ...couponForm, subscription_plan_id: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs">
                <option value="">جميع الباقات</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select value={couponForm.discount_type} onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })} className="rounded-lg border px-3 py-2 text-xs">
                  {discountTypes.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <input type="number" step="0.01" required placeholder="القيمة" value={couponForm.discount_value} onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCouponModal(false)} className="px-3 py-1.5 border rounded-lg text-xs">إلغاء</button>
                <button type="submit" className="px-3 py-1.5 bg-[#1B5E4B] text-white rounded-lg text-xs font-bold">حفظ الكوبون</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Affiliate */}
      {showAffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-md rounded-xl bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold">تسجيل مسوّق بالعمولة</h3>
            <form onSubmit={handleSaveAffiliate} className="space-y-3">
              <input type="text" required placeholder="اسم المسوّق *" value={affForm.name} onChange={(e) => setAffForm({ ...affForm, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required placeholder="كود الإحالة *" value={affForm.referral_code} onChange={(e) => setAffForm({ ...affForm, referral_code: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono uppercase" />
                <input type="number" required placeholder="نسبة العمولة %" value={affForm.commission_pct} onChange={(e) => setAffForm({ ...affForm, commission_pct: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAffModal(false)} className="px-3 py-1.5 border rounded-lg text-xs">إلغاء</button>
                <button type="submit" className="px-3 py-1.5 bg-[#1B5E4B] text-white rounded-lg text-xs font-bold">حفظ المسوّق</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable ZATCA Invoice */}
      {printInv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white text-[#1A202C] shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-5 py-3 border-b print:hidden">
              <h3 className="text-sm font-bold">فاتورة ضريبية مبسطة (متوافقة مع ZATCA)</h3>
              <button type="button" onClick={() => setPrintInv(null)}><XMarkIcon className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start border-b-2 border-[#1B5E4B] pb-4">
                <div className="space-y-1 text-xs">
                  <div className="text-base font-extrabold text-[#1B5E4B]">{printInv.seller_name}</div>
                  <div>الرقم الضريبي: <strong className="font-mono">{printInv.seller_vat_number}</strong></div>
                  <div>رقم الفاتورة: <strong className="font-mono">{printInv.invoice_number}</strong></div>
                  <div>التاريخ: <strong className="font-mono">{printInv.issued_at}</strong></div>
                </div>
                {zatcaQrUrl && <img src={zatcaQrUrl} alt="ZATCA QR" className="w-28 h-28 border rounded p-1" />}
              </div>

              <div className="text-xs space-y-1">
                <div><strong>العميل (المدرسة):</strong> {printInv.school_name}</div>
                <div><strong>الباقة / الخدمة:</strong> {printInv.plan_name}</div>
              </div>

              <div className="rounded-lg border p-3 text-xs space-y-1.5 bg-[#FAFBFC]">
                <div className="flex justify-between"><span>المبلغ قبل الضريبة:</span><span className="font-mono">{formatMoney(printInv.subtotal)} ريال</span></div>
                <div className="flex justify-between text-emerald-700"><span>الخصم:</span><span className="font-mono">- {formatMoney(printInv.discount_amount)} ريال</span></div>
                <div className="flex justify-between"><span>ضريبة القيمة المضافة ({printInv.vat_rate}%):</span><span className="font-mono">{formatMoney(printInv.vat_amount)} ريال</span></div>
                <div className="flex justify-between font-extrabold text-sm text-[#1B5E4B] border-t pt-2"><span>الإجمالي شامل الضريبة:</span><span className="font-mono">{formatMoney(printInv.total_amount)} ريال</span></div>
              </div>

              <div className="flex justify-end gap-2 print:hidden">
                <button type="button" onClick={() => setPrintInv(null)} className="px-4 py-2 border rounded-lg text-xs">إغلاق</button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B5E4B] text-white rounded-lg text-xs font-bold">
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة الفاتورة A4</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
