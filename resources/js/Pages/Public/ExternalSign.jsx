import { useState } from 'react';
import axios from 'axios';
import { Head } from '@inertiajs/react';
import SignaturePad from '@/Components/PrincipalDashboard/Common/SignaturePad';

export default function ExternalSign({ token, link }) {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSign = async (dataUrl) => {
    setSaving(true);
    setError('');

    try {
      await axios.post(`/sign/${token}`, { signature_data: dataUrl });
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر حفظ التوقيع.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-[#1A202C] flex items-center justify-center p-4">
      <Head title="توقيع مستند" />
      <div className="w-full max-w-lg bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-4">
        <div className="text-center border-b border-[#E2E6EC] pb-3">
          <div className="text-sm font-bold">{link?.school_name || 'منصة المدارس'}</div>
          <div className="text-[11px] text-[#5A6577] mt-1">توقيع مستند رسمي</div>
        </div>

        {!link ? (
          <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
            رابط التوقيع غير صالح. يرجى طلب رابط جديد من إدارة المدرسة.
          </p>
        ) : saved ? (
          <div className="text-center space-y-2 py-6">
            <div className="text-sm font-bold text-[#1B5E4B]">تم حفظ توقيعك بنجاح. شكراً لك.</div>
            <p className="text-[11px] text-[#5A6577]">يمكنك إغلاق هذه الصفحة الآن.</p>
          </div>
        ) : (
          <>
            <div className="space-y-1 text-xs">
              <div>
                <span className="text-[#5A6577]">المستند: </span>
                <span className="font-semibold">{link.document_title}</span>
              </div>
              <div>
                <span className="text-[#5A6577]">الموقّع: </span>
                <span className="font-semibold">{link.signer_name}</span>
                {link.signer_role ? ` — ${link.signer_role}` : ''}
              </div>
              <div>
                <span className="text-[#5A6577]">صلاحية الرابط حتى: </span>
                <span className="font-semibold">{link.expires_at}</span>
              </div>
            </div>

            {!link.is_usable ? (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                حالة الرابط: {link.state}. لا يمكن التوقيع عبره.
              </p>
            ) : (
              <>
                {error && (
                  <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-2.5">
                    {error}
                  </p>
                )}
                <SignaturePad onSave={handleSign} saving={saving} saveLabel="حفظ التوقيع" height={170} />
                <p className="text-[10.5px] text-[#7A869A] leading-5">
                  بتوقيعك هنا تُقرّ بأنك اطّلعت على المستند المذكور أعلاه، ويُحفظ التوقيع مع اسمك ووقت التوقيع في سجل
                  المدرسة.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
