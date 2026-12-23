import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import { CheckBadgeIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import SignaturePad from '../../PrincipalDashboard/Common/SignaturePad';

export default function VicePrincipalSettingsWorkspace({ initialSignature, hasSchoolStamp, schoolName }) {
  const [signature, setSignature] = useState(initialSignature || null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveSignature = async (dataUrl) => {
    setSaving(true);
    try {
      const res = await axios.post('/vice-principal/settings/signature', {
        signature_data: dataUrl,
      });
      setSignature(res.data.signature_data);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      showToast('error', firstErr || err.response?.data?.message || 'تعذر حفظ التوقيع.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSignature = async () => {
    if (!(await confirmDialog('هل تريد مسح التوقيع اليدوي المحفوظ؟'))) return;
    setSaving(true);
    try {
      const res = await axios.delete('/vice-principal/settings/signature');
      setSignature(null);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر مسح التوقيع.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
          إعدادات التوقيع اليدوي لوكيل المدرسة
        </h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
          يُدرج توقيعك المحفوظ تلقائياً في خانة «توقيع الوكيل المختص» عند رفع المعاملات للاعتماد أو طباعة كشوف الانتظار.
        </p>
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

      {/* School Stamp Status Note */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CheckBadgeIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <div className="text-xs">
            <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">الختم الرسمي للمدرسة ({schoolName}): </span>
            <span className={hasSchoolStamp ? 'text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold' : 'text-amber-600 font-semibold'}>
              {hasSchoolStamp ? 'مرفوع ومفعّل بواسطة مدير المدرسة' : 'لم يُرفع بعد من قِبل مدير المدرسة'}
            </span>
          </div>
        </div>
      </div>

      {/* Signature Card */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div className="flex items-center gap-2">
            <PencilSquareIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              توقيعك اليدوي الرسمي
            </h2>
          </div>

          {signature && (
            <button
              type="button"
              disabled={saving}
              onClick={handleDeleteSignature}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold cursor-pointer"
            >
              <TrashIcon className="w-4 h-4" />
              <span>مسح التوقيع</span>
            </button>
          )}
        </div>

        {signature && (
          <div className="p-4 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] flex flex-col items-center gap-2">
            <span className="text-[11px] font-semibold text-[#5A6577]">التوقيع المحفوظ حالياً</span>
            <img src={signature} alt="توقيع الوكيل" className="max-h-24 object-contain" />
          </div>
        )}

        <SignaturePad onSave={handleSaveSignature} saving={saving} />
      </div>
    </div>
  );
}
