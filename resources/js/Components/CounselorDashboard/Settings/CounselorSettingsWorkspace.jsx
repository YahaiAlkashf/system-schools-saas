import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import { CheckCircleIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import SignaturePad from '../../PrincipalDashboard/Common/SignaturePad';

export default function CounselorSettingsWorkspace({ signatureData: initialSig, hasSchoolStamp, schoolName }) {
  const [signatureData, setSignatureData] = useState(initialSig || null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveSignature = async (dataUrl) => {
    setSaving(true);
    try {
      const res = await axios.post('/counselor/settings/signature', { signature_data: dataUrl });
      setSignatureData(res.data.signature_data);
      showToast(res.data.message || 'تم حفظ التوقيع اليدوي بنجاح.');
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذر حفظ التوقيع اليدوي.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSignature = async () => {
    if (!(await confirmDialog('هل أنت متأكد من مسح توقيعك اليدوي المحفوظ؟'))) return;
    setDeleting(true);
    try {
      const res = await axios.delete('/counselor/settings/signature');
      setSignatureData(null);
      showToast(res.data.message || 'تم مسح التوقيع اليدوي بنجاح.');
    } catch {
      showToast('تعذر مسح التوقيع.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      <div>
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">إعدادات التوقيع اليدوي للموجّه الطلابي</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
          يُدرج توقيعك اليدوي تلقائياً في خانة «الموجّه الطلابي» في جميع استمارات الحصر ودراسات الحالة والمعاملات المرفوعة للمدير
        </p>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PencilSquareIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">التوقيع اليدوي المعتمد</h2>
          </div>

          {signatureData && (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteSignature}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <TrashIcon className="w-3.5 h-3.5" />
              <span>{deleting ? 'جاري المسح...' : 'مسح التوقيع'}</span>
            </button>
          )}
        </div>

        {signatureData && (
          <div className="p-4 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-center space-y-2">
            <div className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">التوقيع المحفوظ حالياً:</div>
            <img src={signatureData} alt="توقيع الموجّه الطلابي" className="max-h-20 mx-auto object-contain bg-white rounded p-2 border border-[#E2E6EC]" />
          </div>
        )}

        <SignaturePad
          height={170}
          saving={saving}
          saveLabel="حفظ التوقيع اليدوي للموجّه"
          onSave={handleSaveSignature}
        />

        <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
          حالة الختم الرسمي لـ <strong>{schoolName}</strong>:{' '}
          <span className={hasSchoolStamp ? 'text-[#1B5E4B] dark:text-[#7AC7AE] font-bold' : 'text-[#B45309] font-bold'}>
            {hasSchoolStamp ? 'مفعّل لدى مدير المدرسة (يُدرج تلقائياً بعد اعتماد المدير)' : 'غير مرفوع بعد من إعدادات المدير'}
          </span>
        </div>
      </div>
    </div>
  );
}
