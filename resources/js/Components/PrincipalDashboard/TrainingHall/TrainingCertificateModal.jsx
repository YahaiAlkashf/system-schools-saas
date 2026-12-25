import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useSchoolStampSelector } from '../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../Common/SchoolStampSelector';

export default function TrainingCertificateModal({
  certPreview,
  schoolName = '',
  principalName = '',
  onClose,
}) {
  const {
    schoolOptions,
    selectedKey,
    setSelectedKey,
    activeSchoolName,
    activeStampSrc: stampSrc,
    signatureSrc,
  } = useSchoolStampSelector(schoolName);

  if (!certPreview) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 print:static print:bg-transparent print:p-0">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white text-[#1A202C] shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:overflow-visible">
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[#E2E6EC] print:hidden">
          <h3 className="text-sm font-bold">شهادة حضور برنامج تدريبي</h3>
          <div className="flex items-center gap-2">
            <SchoolStampSelector
              compact
              schoolOptions={schoolOptions}
              selectedKey={selectedKey}
              onChange={(key) => setSelectedKey(key)}
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              <XMarkIcon className="w-5 h-5 text-[#5A6577]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-8 print:overflow-visible print:p-0">
          <div className="border-4 border-double border-[#1B5E4B] rounded-xl p-6 sm:p-8 text-center space-y-4">
            <div className="text-sm font-bold text-[#1B5E4B]">{activeSchoolName}</div>
            <h2 className="text-2xl font-extrabold text-[#1A202C]">شهادة حضور وتطوير مهني</h2>
            <p className="text-sm text-[#4A5568]">تشهد إدارة المدرسة بأن الأستاذ / الأستاذة:</p>
            <div className="text-xl font-extrabold text-[#1B5E4B]">
              {certPreview.attendee.attendee_name}
            </div>
            <p className="text-sm leading-relaxed text-[#4A5568]">
              قد حضر/ت البرنامج التدريبي بعنوان: <strong>«{certPreview.workshop.title}»</strong>
              <br />
              بإجمالي <strong>{certPreview.workshop.hours} ساعات تدريبية</strong> بتاريخ{' '}
              <span className="font-mono">{certPreview.workshop.workshop_date}</span>،
              <br />
              وقد مُنح/ت <strong>{certPreview.attendee.badge_title}</strong>.
            </p>

            {/* Signatures & Official School Stamp Row */}
            <div className="grid grid-cols-3 items-center gap-4 pt-6 border-t border-[#E2E6EC] text-xs">
              <div className="text-center">
                <div className="text-[#5A6577]">المدرب</div>
                <div className="font-bold mt-1">{certPreview.workshop.trainer_name}</div>
              </div>

              <div className="flex flex-col items-center justify-center">
                {stampSrc ? (
                  <img
                    src={stampSrc}
                    alt="الختم الرسمي للمدرسة"
                    className="h-16 w-auto object-contain opacity-90"
                  />
                ) : (
                  <div className="text-[10px] text-[#94A3B8]">الختم الرسمي</div>
                )}
              </div>

              <div className="text-center">
                <div className="text-[#5A6577]">مدير المدرسة</div>
                <div className="font-bold mt-1">{principalName || 'إدارة المدرسة'}</div>
                {signatureSrc && (
                  <img
                    src={signatureSrc}
                    alt="توقيع مدير المدرسة"
                    className="h-10 mx-auto mt-1 object-contain"
                  />
                )}
              </div>
            </div>

            {/* Quiet Certificate Code below signature line (no box/border) */}
            {certPreview.attendee.certificate_code && (
              <div className="pt-2 flex justify-end">
                <span className="font-mono text-[10px] text-[#94A3B8] tracking-wide">
                  {certPreview.attendee.certificate_code}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex justify-end gap-2 px-6 py-3.5 border-t border-[#E2E6EC] bg-white print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer"
          >
            إغلاق
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة الشهادة A4</span>
          </button>
        </div>
      </div>
    </div>
  );
}
