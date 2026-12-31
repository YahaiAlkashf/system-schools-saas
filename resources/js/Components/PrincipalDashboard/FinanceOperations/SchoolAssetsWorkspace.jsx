import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import QRCode from 'qrcode';
import {
  ArchiveBoxIcon,
  ArrowDownTrayIcon,
  BanknotesIcon,
  CubeIcon,
  PlusIcon,
  PrinterIcon,
  QrCodeIcon,
  TrashIcon,
  WrenchScrewdriverIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const CONDITION_BADGE = {
  excellent: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  good: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800',
  needs_maintenance: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  damaged_return: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
};

export default function SchoolAssetsWorkspace({
  schoolName = '',
  staff = [],
  categories = [],
  conditions = [],
}) {
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState({
    total_items: 0,
    total_quantity: 0,
    total_value: 0,
    needs_maintenance: 0,
    damaged: 0,
  });
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);

  const assetsPag = usePagination(assets, 10);

  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: categories[0]?.value || 'electronics',
    serial_number: '',
    condition: 'excellent',
    quantity: 1,
    unit_value: '',
    location: '',
    custodian_user_id: '',
    acquired_at: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  // Printable QR Asset Tag Modal
  const [qrAsset, setQrAsset] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/finance/assets/records', {
        params: {
          category: categoryFilter || undefined,
          condition: conditionFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setAssets(data.assets || []);
      setStats(data.stats || {});
    } catch {
      showToast('تعذّر تحميل سجل الأصول والعُهد.', 'error');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, conditionFilter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchAssets, 200);
    return () => clearTimeout(timer);
  }, [fetchAssets]);

  const openQrCard = async (asset) => {
    setQrAsset(asset);
    const qrPayload = [
      `TAG: ${asset.asset_tag}`,
      `SCHOOL: ${schoolName}`,
      `ASSET: ${asset.name}`,
      asset.location ? `LOC: ${asset.location}` : null,
      asset.custodian_name ? `CUSTODIAN: ${asset.custodian_name}` : null,
      asset.serial_number ? `SN: ${asset.serial_number}` : null,
    ].filter(Boolean).join('\n');

    try {
      const url = await QRCode.toDataURL(qrPayload, {
        width: 192,
        margin: 1,
        color: { dark: '#1B5E4B', light: '#FFFFFF' },
      });
      setQrDataUrl(url);
    } catch {
      setQrDataUrl('');
    }
  };

  const handleAddAsset = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity || 1),
        unit_value: form.unit_value === '' ? 0 : Number(form.unit_value),
        custodian_user_id: form.custodian_user_id ? Number(form.custodian_user_id) : null,
      };
      const { data } = await axios.post('/principal/finance/assets', payload);
      showToast(data.message || 'تم تسجيل الأصل وإصدار بطاقة QR بنجاح.');
      setShowAddModal(false);
      setForm({
        name: '',
        category: categories[0]?.value || 'electronics',
        serial_number: '',
        condition: 'excellent',
        quantity: 1,
        unit_value: '',
        location: '',
        custodian_user_id: '',
        acquired_at: new Date().toISOString().slice(0, 10),
        notes: '',
      });
      fetchAssets();
    } catch (err) {
      const msg = err.response?.data?.message || 'تحقق من حقول تسجيل الأصل.';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConditionChange = async (assetId, newCondition) => {
    try {
      const { data } = await axios.put(`/principal/finance/assets/${assetId}`, {
        condition: newCondition,
      });
      showToast(data.message || 'تم تحديث الحالة الفنية للأصل.');
      fetchAssets();
    } catch {
      showToast('تعذّر تحديث حالة الأصل.', 'error');
    }
  };

  const handleDeleteAsset = async (assetId) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذا الأصل من سجل الجرد؟'))) return;
    try {
      const { data } = await axios.delete(`/principal/finance/assets/${assetId}`);
      showToast(data.message || 'تم حذف الأصل بنجاح.');
      fetchAssets();
    } catch {
      showToast('تعذّر حذف الأصل.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            جرد الأصول والعُهد المدرسية الذكي (QR Asset Tags)
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — تتبع الأجهزة، الأثاث، معامل المدرسة، المستلمين للعُهد، وإصدار بطاقات QR قابلة للطباعة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/principal/finance/assets/export"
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
            <span>طباعة الجرد A4</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إضافة أصل / عهدة</span>
          </button>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${
            feedback.kind === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الأصناف المسجلة</span>
            <ArchiveBoxIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {stats.total_items || 0}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الكميات (القطع)</span>
            <CubeIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {stats.total_quantity || 0}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">القيمة التقديرية للأصول</span>
            <BanknotesIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
            {formatMoney(stats.total_value)} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">تحتاج صيانة / تالف</span>
            <WrenchScrewdriverIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {(stats.needs_maintenance || 0) + (stats.damaged || 0)}
          </div>
        </div>
      </div>

      {/* Filters + Inventory Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث برمز الأصل، الاسم، الرقم التسلسلي، أو الموقع..."
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
          >
            <option value="">جميع التصنيفات</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
          >
            <option value="">جميع الحالات الفنية</option>
            {conditions.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                <th className="py-2.5 px-3 font-bold">رمز الأصل (Tag)</th>
                <th className="py-2.5 px-3 font-bold">الصنف / الأصل</th>
                <th className="py-2.5 px-3 font-bold">التصنيف</th>
                <th className="py-2.5 px-3 font-bold">الموقع / الغرفة</th>
                <th className="py-2.5 px-3 font-bold">المستلم (العهدة)</th>
                <th className="py-2.5 px-3 font-bold">الكمية</th>
                <th className="py-2.5 px-3 font-bold">القيمة الإجمالية</th>
                <th className="py-2.5 px-3 font-bold">الحالة الفنية</th>
                <th className="py-2.5 px-3 font-bold text-center print:hidden">QR / إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[#5A6577] dark:text-[#9AA3AF]">
                    جاري تحميل سجل الأصول...
                  </td>
                </tr>
              ) : assets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[#5A6577] dark:text-[#9AA3AF]">
                    لا توجد أصول أو عُهد مسجلة وفق الفلاتر الحالية.
                  </td>
                </tr>
              ) : (
                assetsPag.paginatedItems.map((asset) => (
                  <tr key={asset.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {asset.asset_tag}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{asset.name}</div>
                      {asset.serial_number && (
                        <div className="text-[11px] font-mono text-[#5A6577] dark:text-[#9AA3AF]">
                          SN: {asset.serial_number}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{asset.category_label}</td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{asset.location || '—'}</td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{asset.custodian_name || 'مستودع المدرسة'}</td>
                    <td className="py-2.5 px-3 font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{asset.quantity}</td>
                    <td className="py-2.5 px-3 font-semibold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">
                      {formatMoney(asset.total_value)}
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={asset.condition}
                        onChange={(e) => handleConditionChange(asset.id, e.target.value)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border cursor-pointer print:hidden ${CONDITION_BADGE[asset.condition] || ''}`}
                      >
                        {conditions.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                      <span className="hidden print:inline font-semibold">{asset.condition_label}</span>
                    </td>
                    <td className="py-2.5 px-3 print:hidden">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQrCard(asset)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:opacity-85 text-[11px] font-bold transition"
                          title="عرض وطباعة بطاقة QR"
                        >
                          <QrCodeIcon className="w-3.5 h-3.5" />
                          <span>QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(asset.id)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition"
                          title="حذف الأصل"
                        >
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
          page={assetsPag.page}
          totalPages={assetsPag.totalPages}
          totalItems={assetsPag.totalItems}
          perPage={assetsPag.perPage}
          onPageChange={assetsPag.setPage}
        />
      </div>

      {/* Add Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">تسجيل أصل / عهدة مدرسية جديدة</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-[#5A6577] hover:text-[#1A202C]">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddAsset} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">اسم الصنف / الأصل *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="مثال: جهاز عرض بروجيكتور Epson — معمل الحاسب"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">التصنيف *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الحالة الفنية *</label>
                  <select
                    required
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    {conditions.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الكمية *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">القيمة التقديرية للوحدة (ريال)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.unit_value}
                    onChange={(e) => setForm({ ...form, unit_value: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الرقم التسلسلي (Serial No)</label>
                  <input
                    type="text"
                    value={form.serial_number}
                    onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الموقع / الغرفة</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="معمل الحاسب 1 / الدور الثاني"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">المستلم (صاحب العهدة)</label>
                  <select
                    value={form.custodian_user_id}
                    onChange={(e) => setForm({ ...form, custodian_user_id: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  >
                    <option value="">— مستودع المدرسة العام —</option>
                    {staff.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">تاريخ التوريد / الاستلام</label>
                  <input
                    type="date"
                    value={form.acquired_at}
                    onChange={(e) => setForm({ ...form, acquired_at: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">ملاحظات إضافية</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {saving ? 'جاري التسجيل...' : 'حفظ وإصدار Asset Tag'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable QR Asset Tag Modal */}
      {qrAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">بطاقة الأصل المدرسي (QR Asset Tag)</h3>
              <button type="button" onClick={() => setQrAsset(null)} className="text-[#5A6577] hover:text-[#1A202C]">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="rounded-xl border-2 border-dashed border-[#1B5E4B] bg-white text-[#1A202C] p-5 text-center space-y-3">
                <div className="text-xs font-bold text-[#1B5E4B]">{schoolName || 'بطاقة عهدة مدرسية'}</div>
                <div className="text-base font-extrabold">{qrAsset.name}</div>
                <div className="inline-block px-3 py-1 rounded-md bg-[#EEF5F2] text-[#1B5E4B] font-mono text-sm font-bold tracking-wider">
                  {qrAsset.asset_tag}
                </div>

                {qrDataUrl && (
                  <div className="flex justify-center py-1">
                    <img src={qrDataUrl} alt={qrAsset.asset_tag} className="w-44 h-44 border border-[#E2E6EC] rounded-lg p-1 bg-white" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-right text-[11px] bg-[#F7F9FB] rounded-lg p-3 border border-[#E2E6EC]">
                  <div><span className="text-[#5A6577]">التصنيف:</span> <strong>{qrAsset.category_label}</strong></div>
                  <div><span className="text-[#5A6577]">الحالة:</span> <strong>{qrAsset.condition_label}</strong></div>
                  <div><span className="text-[#5A6577]">الموقع:</span> <strong>{qrAsset.location || '—'}</strong></div>
                  <div><span className="text-[#5A6577]">المستلم:</span> <strong>{qrAsset.custodian_name || 'مستودع المدرسة'}</strong></div>
                  {qrAsset.serial_number && (
                    <div className="col-span-2">
                      <span className="text-[#5A6577]">الرقم التسلسلي:</span> <strong className="font-mono">{qrAsset.serial_number}</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-4 print:hidden">
                <button
                  type="button"
                  onClick={() => setQrAsset(null)}
                  className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF]"
                >
                  إغلاق
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
                >
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة البطاقة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
