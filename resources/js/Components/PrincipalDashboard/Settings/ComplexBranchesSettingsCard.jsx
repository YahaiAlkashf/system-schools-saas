import { useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowUpTrayIcon,
  BuildingLibraryIcon,
  CheckBadgeIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function ComplexBranchesSettingsCard({ school, isComplex }) {
  const [branches, setBranches] = useState(Array.isArray(school?.branches) ? school.branches : []);
  const [newName, setNewName] = useState('');
  const [newMinistryCode, setNewMinistryCode] = useState('');
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3500);
  };

  const handleAddBranch = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      const { data } = await axios.post('/principal/settings/branches', {
        name: newName.trim(),
        ministry_code: newMinistryCode.trim() || null,
      });
      setBranches((prev) => [...prev, data.branch]);
      setNewName('');
      setNewMinistryCode('');
      showMsg(data.message || 'تم إضافة المدرسة إلى المجمع.');
      router.reload({ only: ['auth'] });
    } catch (err) {
      showMsg(err.response?.data?.message || 'تعذّر إضافة المدرسة.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateBranch = async (branch) => {
    if (!branch.name?.trim()) {
      showMsg('اسم المدرسة مطلوب.', 'error');
      return;
    }
    setBusyId(`save-${branch.id}`);
    try {
      const { data } = await axios.put(`/principal/settings/branches/${branch.id}`, {
        name: branch.name.trim(),
        ministry_code: branch.ministry_code?.trim() || null,
      });
      setBranches((prev) => prev.map((b) => (b.id === branch.id ? data.branch : b)));
      showMsg(data.message || 'تم حفظ بيانات المدرسة.');
      router.reload({ only: ['auth'] });
    } catch (err) {
      showMsg(err.response?.data?.message || 'تعذّر حفظ التعديلات.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadBranchStamp = async (branchId, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('stamp', file);
    setBusyId(`stamp-${branchId}`);
    try {
      const { data } = await axios.post(`/principal/settings/branches/${branchId}/stamp`, formData, {
        headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' },
      });
      setBranches((prev) => prev.map((b) => (b.id === branchId ? data.branch : b)));
      showMsg(data.message || 'تم رفع الختم الرسمي للمدرسة.');
      router.reload({ only: ['auth'] });
    } catch (err) {
      const msg = err.response?.data?.errors?.stamp?.[0] || err.response?.data?.message || 'تعذّر رفع الختم.';
      showMsg(msg, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBranchStamp = async (branchId) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف الختم الرسمي لهذه المدرسة؟'))) return;
    setBusyId(`delstamp-${branchId}`);
    try {
      const { data } = await axios.delete(`/principal/settings/branches/${branchId}/stamp`);
      setBranches((prev) => prev.map((b) => (b.id === branchId ? data.branch : b)));
      showMsg(data.message || 'تم حذف الختم.');
      router.reload({ only: ['auth'] });
    } catch {
      showMsg('تعذّر حذف الختم.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBranch = async (branch) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${branch.name}» وختمها من المجمع؟`))) return;
    setBusyId(`del-${branch.id}`);
    try {
      await axios.delete(`/principal/settings/branches/${branch.id}`);
      setBranches((prev) => prev.filter((b) => b.id !== branch.id));
      showMsg('تم حذف المدرسة من المجمع.');
      router.reload({ only: ['auth'] });
    } catch {
      showMsg('تعذّر حذف المدرسة.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (!isComplex && branches.length === 0) return null;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <BuildingLibraryIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              مدارس المجمع والأختام والأرقام الوزارية
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              أضف المدارس التابعة للمجمع مع الرقم الوزاري والختم الخاص بكل مدرسة، وستظهر لك قائمة للاختيار منها في المسودات والشهادات والطباعة.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold">
          {branches.length + 1} مدارس في المجمع
        </span>
      </div>

      {message && (
        <div
          className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${
            message.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Add New Branch Form */}
      <form
        onSubmit={handleAddBranch}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]"
      >
        <div className="sm:col-span-6">
          <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
            اسم المدرسة الإضافية *
          </label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="مثال: متوسطة المجمع / ثانوية المجمع"
            className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-3 py-2"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
            الرقم الوزاري
          </label>
          <input
            type="text"
            dir="ltr"
            value={newMinistryCode}
            onChange={(e) => setNewMinistryCode(e.target.value)}
            placeholder="مثال: 441206"
            className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-3 py-2 font-mono text-right"
          />
        </div>
        <div className="sm:col-span-3 flex items-end">
          <button
            type="submit"
            disabled={adding}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <PlusIcon className="w-4 h-4" />
            <span>{adding ? 'جاري الإضافة...' : 'إضافة مدرسة'}</span>
          </button>
        </div>
      </form>

      {/* Branches Cards */}
      {branches.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#7A869A] border border-dashed border-[#D4DAE2] dark:border-[#323840] rounded-xl">
          لم يتم إضافة مدارس إضافية للمجمع بعد. استخدم النموذج أعلاه لإضافة المدارس ورفع ختم كل مدرسة.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((branch) => {
            const stampSrc = branch.stamp_data_uri || branch.stamp_url || null;
            return (
              <div
                key={branch.id}
                className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-semibold text-[#5A6577] mb-1">اسم المدرسة</label>
                    <input
                      type="text"
                      value={branch.name}
                      onChange={(e) =>
                        setBranches((prev) =>
                          prev.map((b) => (b.id === branch.id ? { ...b, name: e.target.value } : b))
                        )
                      }
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-[#5A6577] mb-1">الرقم الوزاري</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={branch.ministry_code || ''}
                      onChange={(e) =>
                        setBranches((prev) =>
                          prev.map((b) =>
                            b.id === branch.id ? { ...b, ministry_code: e.target.value } : b
                          )
                        )
                      }
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5 font-mono text-right"
                    />
                  </div>
                </div>

                {/* Branch Stamp Box */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-dashed border-[#CBD5E1] dark:border-[#3A414A] bg-white dark:bg-[#1C2024]">
                  <div className="flex items-center gap-3 min-w-0">
                    {stampSrc ? (
                      <img
                        src={stampSrc}
                        alt={`ختم ${branch.name}`}
                        className="h-14 w-14 object-contain rounded border border-[#E2E6EC] p-1 bg-white shrink-0"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-lg bg-[#F3F5F7] dark:bg-[#14171A] flex items-center justify-center text-[#94A3B8] shrink-0">
                        <CheckBadgeIcon className="w-7 h-7" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                        {stampSrc ? 'الختم الرسمي محفوظ' : 'لم يُرفع ختم لهذه المدرسة'}
                      </div>
                      <div className="text-[10.5px] text-[#7A869A]">PNG بخلفية شفافة (حد أقصى 2MB)</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-[11px] font-bold cursor-pointer">
                      <ArrowUpTrayIcon className="w-3.5 h-3.5" />
                      <span>
                        {busyId === `stamp-${branch.id}` ? 'رفع...' : stampSrc ? 'تغيير' : 'رفع ختم'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          handleUploadBranchStamp(branch.id, file);
                        }}
                      />
                    </label>
                    {stampSrc && (
                      <button
                        type="button"
                        disabled={busyId === `delstamp-${branch.id}`}
                        onClick={() => handleDeleteBranchStamp(branch.id)}
                        className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        title="حذف الختم"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Save / Delete Row */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === `del-${branch.id}`}
                    onClick={() => handleDeleteBranch(branch)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[11px] font-bold cursor-pointer"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    <span>حذف المدرسة</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === `save-${branch.id}`}
                    onClick={() => handleUpdateBranch(branch)}
                    className="px-3.5 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                  >
                    {busyId === `save-${branch.id}` ? 'حفظ...' : 'حفظ البيانات'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
