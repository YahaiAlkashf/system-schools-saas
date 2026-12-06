import { Head } from '@inertiajs/react';

export default function VerifyDocument({ document, code }) {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-[#1A202C] flex items-center justify-center p-4">
      <Head title="التحقق من صحة مستند" />

      <div className="w-full max-w-lg bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-4">
        <div className="text-center border-b border-[#E2E6EC] pb-3">
          <div className="text-sm font-bold">التحقق من صحة المستندات</div>
          <div className="text-[11px] text-[#5A6577] mt-1">منصة المدارس</div>
        </div>

        {!document ? (
          <div className="text-center space-y-2 py-6">
            <div className="text-sm font-bold text-[#B91C1C]">لم يتم العثور على مستند بهذا الرمز</div>
            <p className="text-[11px] text-[#5A6577]">
              قد يكون الرمز غير صحيح أو أن المستند لم يعد متاحاً. يرجى مراجعة إدارة المدرسة.
            </p>
          </div>
        ) : (
          <>
            <div
              className={`p-3 rounded-md text-xs font-semibold border ${
                document.is_genuine
                  ? 'bg-[#EEF5F2] border-[#B7DFCF] text-[#1B5E4B]'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {document.is_genuine
                ? 'هذا المستند صادر من المدرسة ومعتمد رسمياً.'
                : 'هذا المستند مسجل في النظام لكنه لم يكتمل اعتماده بعد.'}
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex gap-2">
                <dt className="text-[#5A6577] min-w-[110px]">المستند</dt>
                <dd className="font-semibold">{document.title}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-[#5A6577] min-w-[110px]">رقم النموذج</dt>
                <dd className="font-semibold">{document.form_code}</dd>
              </div>
              {document.reference && (
                <div className="flex gap-2">
                  <dt className="text-[#5A6577] min-w-[110px]">الرقم المرجعي</dt>
                  <dd className="font-semibold">{document.reference}</dd>
                </div>
              )}
              <div className="flex gap-2">
                <dt className="text-[#5A6577] min-w-[110px]">المدرسة</dt>
                <dd className="font-semibold">{document.school_name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-[#5A6577] min-w-[110px]">القسم</dt>
                <dd className="font-semibold">{document.department}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-[#5A6577] min-w-[110px]">الحالة</dt>
                <dd className="font-semibold">{document.status_label}</dd>
              </div>
              {code && (
                <div className="flex gap-2">
                  <dt className="text-[#5A6577] min-w-[110px]">رمز التحقق</dt>
                  <dd className="font-mono font-semibold">{code}</dd>
                </div>
              )}
            </dl>

            <div className="border-t border-[#E2E6EC] pt-3 space-y-2 text-xs">
              <div className="font-bold text-[#1F3A5F]">التواقيع</div>
              <div className="flex gap-2">
                <span className="text-[#5A6577] min-w-[110px]">وكيل المدرسة</span>
                <span className="font-semibold">
                  {document.signatures.vice_principal_name || '—'}
                  {document.signatures.vice_principal_signed_at
                    ? ` — ${document.signatures.vice_principal_signed_at}`
                    : ''}
                </span>
              </div>
              <div className="flex gap-2">
                <span className="text-[#5A6577] min-w-[110px]">مدير المدرسة</span>
                <span className="font-semibold">
                  {document.signatures.principal_name || 'لم يُعتمد بعد'}
                  {document.signatures.principal_approved_at ? ` — ${document.signatures.principal_approved_at}` : ''}
                </span>
              </div>
              {document.is_archived && (
                <div className="flex gap-2">
                  <span className="text-[#5A6577] min-w-[110px]">الأرشفة</span>
                  <span className="font-semibold">مؤرشف في {document.archived_at}</span>
                </div>
              )}
            </div>

            <p className="text-[10.5px] text-[#7A869A] leading-5 border-t border-[#E2E6EC] pt-3">
              تعرض هذه الصفحة بيانات الاعتماد فقط، ولا تعرض محتوى المستند.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
