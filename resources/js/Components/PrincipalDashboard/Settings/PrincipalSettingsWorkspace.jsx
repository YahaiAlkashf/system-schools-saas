import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowUpTrayIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import SignaturePad from '../Common/SignaturePad';

export default function PrincipalSettingsWorkspace({ school, userSignature }) {
  const { props } = usePage();
  const user = props.auth?.user;

  const fileInputRef = useRef(null);
  const [stampUrl, setStampUrl] = useState(school?.stamp_data_uri || school?.stamp_url || null);
  const [uploadingStamp, setUploadingStamp] = useState(false);
  const [deletingStamp, setDeletingStamp] = useState(false);

  const [savedSignature, setSavedSignature] = useState(userSignature || null);
  const [savingSignature, setSavingSignature] = useState(false);
  const [deletingSignature, setDeletingSignature] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleStampFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('stamp', file);

    setUploadingStamp(true);
    try {
      const res = await axios.post('/principal/settings/stamp', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });
      setStampUrl(res.data.stamp_data_uri || res.data.stamp_url);
      showToast(res.data.message || 'تم رفع الختم الرسمي بنجاح.');
      router.reload({ only: ['auth'] });
    } catch (error) {
      const msg =
        error.response?.data?.errors?.stamp?.[0] ||
        error.response?.data?.message ||
        'تعذر رفع صورة الختم.';
      showToast(msg, 'error');
    } finally {
      setUploadingStamp(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteStamp = async () => {
    if (!(await confirmDialog('هل أنت متأكد من حذف الختم المدرسي الرسمي؟'))) return;
    setDeletingStamp(true);
    try {
      const res = await axios.delete('/principal/settings/stamp', {
        headers: { Accept: 'application/json' },
      });
      setStampUrl(null);
      showToast(res.data.message || 'تم حذف الختم المدرسي.');
      router.reload({ only: ['auth'] });
    } catch {
      showToast('تعذر حذف الختم.', 'error');
    } finally {
      setDeletingStamp(false);
    }
  };

  const handleSaveSignature = async (dataUrl) => {
    setSavingSignature(true);
    try {
      const res = await axios.post(
        '/principal/settings/signature',
        { signature_data: dataUrl },
        { headers: { Accept: 'application/json' } }
      );
      setSavedSignature(res.data.signature_data);
      showToast(res.data.message || 'تم حفظ التوقيع اليدوي بنجاح.');
      router.reload({ only: ['auth'] });
    } catch (error) {
      const msg =
        error.response?.data?.errors?.signature_data?.[0] ||
        error.response?.data?.message ||
        'تعذر حفظ التوقيع اليدوي.';
      showToast(msg, 'error');
    } finally {
      setSavingSignature(false);
    }
  };

  const handleDeleteSignature = async () => {
    if (!(await confirmDialog('هل أنت متأكد من حذف توقيعك اليدوي المحفوظ؟'))) return;
    setDeletingSignature(true);
    try {
      const res = await axios.delete('/principal/settings/signature', {
        headers: { Accept: 'application/json' },
      });
      setSavedSignature(null);
      showToast(res.data.message || 'تم حذف التوقيع اليدوي.');
      router.reload({ only: ['auth'] });
    } catch {
      showToast('تعذر حذف التوقيع.', 'error');
    } finally {
      setDeletingSignature(false);
    }
  };

  return (
    <>
      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          {toast.type === 'error' ? (
            <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            إعدادات الختم الرسمي والتوقيع اليدوي
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            يُرفَق الختم المدرسي وتوقيعك اليدوي تلقائياً في جميع المسودات والاستمارات الصادرة منك مع إمكانية التعديل لكل مسودة.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* School Official Stamp Card */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                  <CheckBadgeIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    الختم المدرسي الرسمي
                  </h2>
                  <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    يُستخدم على جميع الوثائق المعتمدة لمدرسة {school?.name}
                  </p>
                </div>
              </div>
              {stampUrl && (
                <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10px] font-bold">
                  محفوظ
                </span>
              )}
            </div>

            <div className="flex flex-col items-center justify-center p-5 rounded-md border border-dashed border-[#CBD5E1] dark:border-[#3A414A] bg-[#F7F8FA] dark:bg-[#14171A] min-h-[170px]">
              {stampUrl ? (
                <img
                  src={stampUrl}
                  alt="الختم المدرسي الرسمي"
                  className="max-h-[135px] max-w-[180px] object-contain"
                />
              ) : (
                <div className="text-center space-y-1.5 text-[#7A869A]">
                  <CheckBadgeIcon className="w-9 h-9 mx-auto opacity-60" />
                  <p className="text-xs font-semibold">لم يتم رفع ختم المدرسة بعد</p>
                  <p className="text-[11px]">يفضل رفع صورة PNG بخلفية شفافة (حد أقصى 2MB)</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleStampFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingStamp}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                <ArrowUpTrayIcon className="w-4 h-4" />
                <span>{uploadingStamp ? 'جاري الرفع...' : stampUrl ? 'تغيير صورة الختم' : 'رفع صورة الختم'}</span>
              </button>

              {stampUrl && (
                <button
                  type="button"
                  disabled={deletingStamp}
                  onClick={handleDeleteStamp}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  <TrashIcon className="w-4 h-4" />
                  <span>{deletingStamp ? 'جاري الحذف...' : 'حذف الختم'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Hand-drawn Signature Card */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-md bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD] flex items-center justify-center">
                  <PencilIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    التوقيع اليدوي لمدير المدرسة
                  </h2>
                  <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">الاسم: {user?.name}</p>
                </div>
              </div>
              {savedSignature && (
                <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10px] font-bold">
                  محفوظ
                </span>
              )}
            </div>

            {savedSignature && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                <div className="flex items-center gap-3">
                  <div className="bg-white border border-[#E2E6EC] rounded px-3 py-1.5">
                    <img
                      src={savedSignature}
                      alt="التوقيع المحفوظ"
                      className="h-10 max-w-[160px] object-contain"
                    />
                  </div>
                  <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">التوقيع الافتراضي الحالي</div>
                    <div>يُدرج تلقائياً في المسودات</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={deletingSignature}
                  onClick={handleDeleteSignature}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                >
                  <TrashIcon className="w-4 h-4" />
                  <span>حذف</span>
                </button>
              </div>
            )}

            <SignaturePad
              onSave={handleSaveSignature}
              saving={savingSignature}
              saveLabel={savedSignature ? 'تحديث التوقيع المحفوظ' : 'حفظ التوقيع اليدوي'}
              height={155}
            />
          </div>
        </div>

        {/* Live Footer Preview */}
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
            <EyeIcon className="w-4 h-4" />
            <span>معاينة تلقائية لكيفية ظهور التوقيع والختم أسفل المسودات الرسمية (A4)</span>
          </div>

          <div className="bg-white border border-[#CBD5E1] rounded-md p-5 text-[#111827] max-w-2xl mx-auto">
            <div className="flex items-center justify-between gap-6 border-t border-[#CBD5E1] pt-4">
              <div className="text-center space-y-1 flex-1">
                <div className="text-xs font-extrabold text-[#1F3A5F]">مدير المدرسة</div>
                <div className="text-xs font-semibold">{user?.name}</div>
                <div className="h-12 flex items-center justify-center">
                  {savedSignature ? (
                    <img
                      src={savedSignature}
                      alt="توقيع المدير"
                      className="max-h-11 max-w-[140px] object-contain"
                    />
                  ) : (
                    <span className="text-[11px] text-[#64748B]">التوقيع: ......................</span>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center justify-center w-[88px] h-[88px]">
                {stampUrl ? (
                  <img
                    src={stampUrl}
                    alt="الختم الرسمي"
                    className="max-w-[84px] max-h-[84px] object-contain opacity-90"
                  />
                ) : (
                  <div className="w-[74px] h-[74px] rounded-full border border-dashed border-[#94A3B8] flex items-center justify-center text-center text-[10px] font-semibold text-[#64748B]">
                    الختم
                    <br />
                    الرسمي
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
