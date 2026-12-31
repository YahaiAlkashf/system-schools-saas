import { useMemo, useState } from 'react';
import axios from 'axios';
import {
  CheckBadgeIcon,
  EyeIcon,
  PaperAirplaneIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const STATUS_BADGE = {
  pending: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  submitted: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
};

export default function SelfUpdateManagementTab({
  teachers = [],
  students = [],
  targetTypes = [],
  memberCounts = {},
  selfUpdates = [],
  onRefresh,
  onToast,
}) {
  // Campaign mode: 'all' | 'categories' | 'single'
  const [sendMode, setSendMode] = useState('categories');
  const [selectedCategories, setSelectedCategories] = useState(['teacher']);
  const [expiresDays, setExpiresDays] = useState(7);
  const [sendWhatsapp, setSendWhatsapp] = useState(true);
  const [sendingBulk, setSendingBulk] = useState(false);

  // Single link form
  const [singleForm, setSingleForm] = useState({
    target_type: 'teacher',
    target_id: '',
    target_name: '',
    target_phone: '',
  });
  const [sendingSingle, setSendingSingle] = useState(false);

  // Filters & Multi-select review
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('submitted'); // default to incoming submitted requests!
  const [selectedIds, setSelectedIds] = useState([]);
  const [reviewingBulk, setReviewingBulk] = useState(false);
  const [inspectItem, setInspectItem] = useState(null);

  const totalAllWithPhone = useMemo(
    () => Object.values(memberCounts).reduce((sum, c) => sum + Number(c?.with_phone || 0), 0),
    [memberCounts]
  );

  const selectedCategoriesCount = useMemo(
    () => selectedCategories.reduce((sum, key) => sum + Number(memberCounts[key]?.with_phone || 0), 0),
    [selectedCategories, memberCounts]
  );

  const singleDirectoryList = useMemo(() => {
    if (singleForm.target_type === 'student') {
      return students.map((s) => ({
        id: s.id,
        name: s.name,
        phone: s.parent_phone || '',
      }));
    }
    return teachers
      .filter((u) => (u.role || 'teacher') === singleForm.target_type)
      .map((u) => ({
        id: u.id,
        name: u.name,
        phone: u.phone || '',
      }));
  }, [singleForm.target_type, teachers, students]);

  // Counts of submitted (awaiting approval) requests per category
  const submittedCountsByCategory = useMemo(() => {
    const map = { all: 0 };
    targetTypes.forEach((t) => {
      map[t.value] = 0;
    });
    selfUpdates.forEach((r) => {
      if (r.status === 'submitted') {
        map.all = (map.all || 0) + 1;
        map[r.target_type] = (map[r.target_type] || 0) + 1;
      }
    });
    return map;
  }, [selfUpdates, targetTypes]);

  const filteredRequests = useMemo(() => {
    return selfUpdates.filter((r) => {
      if (categoryFilter !== 'all' && r.target_type !== categoryFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [selfUpdates, categoryFilter, statusFilter]);

  const requestsPag = usePagination(filteredRequests, 10);

  const selectableSubmittedInView = useMemo(
    () => filteredRequests.filter((r) => r.status === 'submitted'),
    [filteredRequests]
  );

  const allVisibleSelected =
    selectableSubmittedInView.length > 0 &&
    selectableSubmittedInView.every((r) => selectedIds.includes(r.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleIds = new Set(selectableSubmittedInView.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      const next = new Set(selectedIds);
      selectableSubmittedInView.forEach((r) => next.add(r.id));
      setSelectedIds(Array.from(next));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCategoryCheckbox = (catValue) => {
    setSelectedCategories((prev) =>
      prev.includes(catValue) ? prev.filter((c) => c !== catValue) : [...prev, catValue]
    );
  };

  const handleBulkSend = async () => {
    const isAll = sendMode === 'all';
    const targetCount = isAll ? totalAllWithPhone : selectedCategoriesCount;

    if (!isAll && selectedCategories.length === 0) {
      onToast?.('يرجى اختيار فئة واحدة على الأقل.', 'error');
      return;
    }

    const ok = await confirmDialog({
      title: 'تأكيد إرسال حملة تحديث البيانات',
      message: isAll
        ? `سيتم توليد وإرسال روابط تحديث البيانات لجميع منسوبي المدرسة والطلاب (${targetCount} شخص لديهم رقم جوال). هل تريد المتابعة؟`
        : `سيتم توليد وإرسال روابط تحديث البيانات للفئات المحددة (${targetCount} شخص لديهم رقم جوال). هل تريد المتابعة؟`,
      confirmText: 'نعم، ابدأ الإرسال',
      variant: 'primary',
    });
    if (!ok) return;

    setSendingBulk(true);
    try {
      const { data } = await axios.post('/principal/whatsapp/self-updates/bulk', {
        scope: isAll ? 'all' : 'categories',
        target_types: isAll ? undefined : selectedCategories,
        expires_days: Number(expiresDays || 7),
        send_whatsapp: sendWhatsapp,
      });
      onToast?.(data.message || 'تم إرسال روابط التحديث الذاتي بنجاح.');
      onRefresh?.();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'تعذّر إرسال الحملة.', 'error');
    } finally {
      setSendingBulk(false);
    }
  };

  const handleSingleSend = async (e) => {
    e.preventDefault();
    setSendingSingle(true);
    try {
      const { data } = await axios.post('/principal/whatsapp/self-updates', {
        ...singleForm,
        target_id: singleForm.target_id ? Number(singleForm.target_id) : null,
        expires_days: Number(expiresDays || 7),
        send_whatsapp: sendWhatsapp,
      });
      onToast?.(data.message || 'تم إنشاء وإرسال رابط التحديث الذاتي.');
      setSingleForm((prev) => ({ ...prev, target_id: '', target_name: '', target_phone: '' }));
      onRefresh?.();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'تحقق من بيانات المستلم.', 'error');
    } finally {
      setSendingSingle(false);
    }
  };

  const handleApproveSingle = async (item) => {
    const ok = await confirmDialog({
      title: 'تأكيد اعتماد ومزامنة البيانات',
      message: `سيتم اعتماد تعديلات «${item.target_name}» (${item.target_type_label}) ومزامنة وتحديث بياناته فعلياً في صفحات منسوبي المدرسة والطلاب. هل تريد المتابعة؟`,
      confirmText: 'نعم، اعتمد وحدّث البيانات',
      variant: 'primary',
    });
    if (!ok) return;

    try {
      const { data } = await axios.post(`/principal/whatsapp/self-updates/${item.id}/approve`);
      onToast?.(data.message || 'تم اعتماد الطلب ومزامنة البيانات بنجاح.');
      setInspectItem(null);
      setSelectedIds((prev) => prev.filter((id) => id !== item.id));
      onRefresh?.();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'تعذّر اعتماد الطلب.', 'error');
    }
  };

  const handleRejectSingle = async (item) => {
    const ok = await confirmDialog({
      title: 'تأكيد رفض طلب التحديث',
      message: `هل أنت متأكد من رفض طلب تحديث «${item.target_name}»؟ لن يتم تغيير أي بيانات في المنصة.`,
      confirmText: 'نعم، ارفض الطلب',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      const { data } = await axios.post(`/principal/whatsapp/self-updates/${item.id}/reject`);
      onToast?.(data.message || 'تم رفض الطلب.');
      setInspectItem(null);
      setSelectedIds((prev) => prev.filter((id) => id !== item.id));
      onRefresh?.();
    } catch {
      onToast?.('تعذّر رفض الطلب.', 'error');
    }
  };

  const handleBulkReview = async (action) => {
    if (selectedIds.length === 0) return;

    const ok = await confirmDialog({
      title: action === 'approve' ? 'تأكيد الاعتماد الجماعي ومزامنة البيانات' : 'تأكيد الرفض الجماعي',
      message:
        action === 'approve'
          ? `سيتم اعتماد (${selectedIds.length}) طلب محدد ومزامنة وتحديث جميع بياناتهم فعلياً في صفحات منسوبي المدرسة والطلاب بالمنصة. هل تريد المتابعة؟`
          : `هل أنت متأكد من رفض (${selectedIds.length}) طلب تحديث محدد؟`,
      confirmText: action === 'approve' ? `نعم، اعتمد وحدّث (${selectedIds.length})` : `نعم، ارفض (${selectedIds.length})`,
      variant: action === 'approve' ? 'primary' : 'danger',
    });
    if (!ok) return;

    setReviewingBulk(true);
    try {
      const { data } = await axios.post('/principal/whatsapp/self-updates/bulk-review', {
        ids: selectedIds,
        action,
      });
      onToast?.(data.message || 'تم تنفيذ الإجراء الجماعي بنجاح.');
      setSelectedIds([]);
      onRefresh?.();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'تعذّر تنفيذ الإجراء الجماعي.', 'error');
    } finally {
      setReviewingBulk(false);
    }
  };

  return (
    <div className="p-5 space-y-6">
      {/* 1. Send Campaign Panel (All / Categories / Single) */}
      <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UsersIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h3 className="text-xs font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                حملة إرسال روابط تحديث البيانات الذاتي (بداية العام أو حسب الحاجة)
              </h3>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                أرسل روابط تحديث معبّأة تلقائياً بالبيانات الحالية للجميع، أو لفئة محددة، أو لشخص بعينه.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {[
              { id: 'all', label: `الجميع (${totalAllWithPhone})` },
              { id: 'categories', label: 'فئة محددة' },
              { id: 'single', label: 'شخص بعينه' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSendMode(m.id)}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition ${
                  sendMode === m.id
                    ? 'bg-[#1B5E4B] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#323840] text-[#4A5568] dark:text-[#CBD5E1]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Shared Validity & WhatsApp Options */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={sendWhatsapp}
              onChange={(e) => setSendWhatsapp(e.target.checked)}
              className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
            />
            <span>إرسال الرابط تلقائياً عبر واتساب المدرسة</span>
          </label>
          <div className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#5A6577]">صلاحية الرابط:</span>
            <input
              type="number"
              min={1}
              max={60}
              value={expiresDays}
              onChange={(e) => setExpiresDays(Number(e.target.value || 7))}
              className="w-16 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] px-2 py-1 text-center font-mono text-xs"
            />
            <span className="text-[11px] text-[#5A6577]">أيام</span>
          </div>
        </div>

        {sendMode === 'all' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] p-3.5 text-xs">
            <div>
              <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                إرسال رابط تحديث ذاتي لجميع منسوبي المدرسة والطلاب وأولياء الأمور
              </div>
              <div className="text-[11px] text-[#5A6577] mt-0.5">
                إجمالي المستلمين الذين لديهم رقم جوال مسجّل: <strong className="font-mono text-[#1B5E4B]">{totalAllWithPhone}</strong>
              </div>
            </div>
            <button
              type="button"
              disabled={sendingBulk || totalAllWithPhone === 0}
              onClick={handleBulkSend}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <PaperAirplaneIcon className="w-4 h-4" />
              <span>{sendingBulk ? 'جاري الإرسال...' : `إرسال للجميع (${totalAllWithPhone})`}</span>
            </button>
          </div>
        )}

        {sendMode === 'categories' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {targetTypes.map((t) => {
                const checked = selectedCategories.includes(t.value);
                const c = memberCounts[t.value] || { total: 0, with_phone: 0 };
                return (
                  <label
                    key={t.value}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs transition ${
                      checked
                        ? 'border-[#1B5E4B] bg-[#EEF5F2] dark:bg-[#1F332C]/60'
                        : 'border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategoryCheckbox(t.value)}
                      className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
                    />
                    <div className="min-w-0">
                      <div className="font-bold truncate">{t.plural_label || t.label}</div>
                      <div className="text-[10.5px] text-[#5A6577] font-mono">
                        {c.with_phone} / {c.total} بجوال
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={sendingBulk || selectedCategories.length === 0 || selectedCategoriesCount === 0}
                onClick={handleBulkSend}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <PaperAirplaneIcon className="w-4 h-4" />
                <span>
                  {sendingBulk ? 'جاري الإرسال...' : `إرسال للفئات المحددة (${selectedCategoriesCount})`}
                </span>
              </button>
            </div>
          </div>
        )}

        {sendMode === 'single' && (
          <form onSubmit={handleSingleSend} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <select
              value={singleForm.target_type}
              onChange={(e) =>
                setSingleForm({ target_type: e.target.value, target_id: '', target_name: '', target_phone: '' })
              }
              className="sm:col-span-3 rounded-lg border border-[#D4DAE2] dark:border-[#323840] px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
            >
              {targetTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={singleForm.target_id}
              onChange={(e) => {
                const found = singleDirectoryList.find((x) => String(x.id) === e.target.value);
                if (found) {
                  setSingleForm((prev) => ({
                    ...prev,
                    target_id: String(found.id),
                    target_name: found.name,
                    target_phone: found.phone || prev.target_phone,
                  }));
                }
              }}
              className="sm:col-span-3 rounded-lg border border-[#D4DAE2] dark:border-[#323840] px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
            >
              <option value="">— اختر من السجل —</option>
              {singleDirectoryList.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="الاسم *"
              value={singleForm.target_name}
              onChange={(e) => setSingleForm((p) => ({ ...p, target_name: e.target.value }))}
              className="sm:col-span-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
            />
            <input
              type="text"
              required
              dir="ltr"
              placeholder="05xxxxxxxx *"
              value={singleForm.target_phone}
              onChange={(e) => setSingleForm((p) => ({ ...p, target_phone: e.target.value }))}
              className="sm:col-span-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] px-3 py-2 text-xs font-mono text-right bg-white dark:bg-[#1C2024]"
            />
            <button
              type="submit"
              disabled={sendingSingle}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {sendingSingle ? 'إرسال...' : 'إرسال الرابط'}
            </button>
          </form>
        )}
      </div>

      {/* 2. Categorized Approval & Review Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Category Filter Pills with Pending Approval Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setSelectedIds([]);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                categoryFilter === 'all'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-[#F3F5F7] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
              }`}
            >
              <span>الكل</span>
              {submittedCountsByCategory.all > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-mono">
                  {submittedCountsByCategory.all}
                </span>
              )}
            </button>

            {targetTypes.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setCategoryFilter(t.value);
                  setSelectedIds([]);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                  categoryFilter === t.value
                    ? 'bg-[#1B5E4B] text-white'
                    : 'bg-[#F3F5F7] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
                }`}
              >
                <span>{t.plural_label || t.label}</span>
                {(submittedCountsByCategory[t.value] || 0) > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-mono">
                    {submittedCountsByCategory[t.value]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setSelectedIds([]);
            }}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold px-3 py-1.5"
          >
            <option value="submitted">بانتظار الاعتماد (وصلت من المستلمين)</option>
            <option value="all">جميع الحالات</option>
            <option value="pending">بانتظار تعبئة المستلم</option>
            <option value="approved">معتمدة ومزامَنة</option>
            <option value="rejected">مرفوضة</option>
          </select>
        </div>

        {/* Bulk Action Bar when rows are selected */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#B7DFCF] dark:border-[#2C4B40] px-4 py-2.5 text-xs">
            <span className="font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
              تم تحديد ({selectedIds.length}) طلب للاعتماد والمزامنة
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={reviewingBulk}
                onClick={() => handleBulkReview('approve')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                <CheckBadgeIcon className="w-4 h-4" />
                <span>اعتماد المحدد ({selectedIds.length}) ومزامنة البيانات</span>
              </button>
              <button
                type="button"
                disabled={reviewingBulk}
                onClick={() => handleBulkReview('reject')}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                رفض المحدد
              </button>
            </div>
          </div>
        )}

        {/* Requests Table */}
        <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    disabled={selectableSubmittedInView.length === 0}
                    onChange={toggleSelectAllVisible}
                    title="تحديد كل الطلبات الواردة في هذا التصنيف"
                    className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer disabled:opacity-30"
                  />
                </th>
                <th className="py-2.5 px-3">الفئة</th>
                <th className="py-2.5 px-3">الاسم</th>
                <th className="py-2.5 px-3">التعديلات</th>
                <th className="py-2.5 px-3">الحالة</th>
                <th className="py-2.5 px-3 text-center">المعاينة والقرار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#5A6577]">
                    لا توجد طلبات تحديث في هذا التصنيف حالياً.
                  </td>
                </tr>
              ) : (
                requestsPag.paginatedItems.map((r) => {
                  const isSubmitted = r.status === 'submitted';
                  const checked = selectedIds.includes(r.id);
                  return (
                    <tr
                      key={r.id}
                      className={`hover:bg-[#F9FAFB] dark:hover:bg-[#22272D] ${
                        checked ? 'bg-[#EEF5F2]/50 dark:bg-[#1F332C]/30' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        {isSubmitted ? (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelectOne(r.id)}
                            className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer"
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold text-[11px]">
                          {r.target_type_label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{r.target_name}</div>
                        <div className="text-[10.5px] font-mono text-[#5A6577]">{r.target_phone || '—'}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        {r.submitted_payload ? (
                          <button
                            type="button"
                            onClick={() => setInspectItem(r)}
                            className="inline-flex items-center gap-1 text-[#1B5E4B] dark:text-[#7AC7AE] font-bold hover:underline cursor-pointer"
                          >
                            <EyeIcon className="w-4 h-4" />
                            <span>عرض القديم والجديد ({r.changed_count || 0} تعديل)</span>
                          </button>
                        ) : (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-600 font-semibold hover:underline"
                          >
                            فتح رابط البوابة
                          </a>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            STATUS_BADGE[r.status] || STATUS_BADGE.pending
                          }`}
                        >
                          {r.status_label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {isSubmitted ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setInspectItem(r)}
                              className="px-2.5 py-1 rounded border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-[11px] font-bold cursor-pointer"
                            >
                              مقارنة
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveSingle(r)}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              اعتماد
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectSingle(r)}
                              className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              رفض
                            </button>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
          <TablePagination
            page={requestsPag.page}
            totalPages={requestsPag.totalPages}
            totalItems={requestsPag.totalItems}
            perPage={requestsPag.perPage}
            onPageChange={requestsPag.setPage}
          />
        </div>
      </div>

      {/* 3. Before / After Diff Inspection Modal */}
      {inspectItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          dir="rtl"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectItem(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A]">
              <div>
                <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                  مقارنة البيانات قبل وبعد التحديث — {inspectItem.target_name}
                </h3>
                <p className="text-[11px] text-[#5A6577]">
                  الفئة: {inspectItem.target_type_label} • عدد الحقول المعدّلة: {inspectItem.changed_count || 0}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-[#252A30] cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5 text-[#5A6577]" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-5">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] text-[#5A6577]">
                    <th className="py-2 px-3">الحقل</th>
                    <th className="py-2 px-3">القيمة الحالية (القديم)</th>
                    <th className="py-2 px-3">القيمة المحدّثة (الجديد)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {(inspectItem.diff || []).map((row) => (
                    <tr
                      key={row.key}
                      className={row.changed ? 'bg-amber-50/70 dark:bg-amber-950/20' : ''}
                    >
                      <td className="py-2 px-3 font-bold">
                        {row.label}
                        {row.changed && (
                          <span className="ms-1.5 px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[9.5px] font-bold">
                            معدّل
                          </span>
                        )}
                      </td>
                      <td className={`py-2 px-3 ${row.changed ? 'line-through text-rose-600' : 'text-[#5A6577]'}`}>
                        {row.old || '—'}
                      </td>
                      <td className={`py-2 px-3 ${row.changed ? 'font-extrabold text-emerald-700 dark:text-emerald-300' : ''}`}>
                        {row.new || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A]">
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="px-4 py-2 rounded-lg border text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>

              {inspectItem.status === 'submitted' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRejectSingle(inspectItem)}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                  >
                    رفض الطلب
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveSingle(inspectItem)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    <CheckBadgeIcon className="w-4 h-4" />
                    <span>اعتماد ومزامنة البيانات في المنصة</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
