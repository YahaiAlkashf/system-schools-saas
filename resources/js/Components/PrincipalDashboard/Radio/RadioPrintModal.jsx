import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function RadioPrintModal({ item, schoolName = '', onClose }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 print:static print:bg-transparent print:p-0">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white text-[#1A202C] border border-[#E2E6EC] shadow-2xl overflow-hidden print:max-h-none print:border-0 print:shadow-none print:overflow-visible">
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] print:hidden">
          <h3 className="text-sm font-bold">بطاقة الإذاعة الصباحية للطباعة</h3>
          <button type="button" onClick={onClose} className="p-1 rounded-md hover:bg-[#F3F5F7] cursor-pointer">
            <XMarkIcon className="w-5 h-5 text-[#5A6577]" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4 print:overflow-visible print:p-0">
          <div className="text-center border-b-2 border-[#1B5E4B] pb-4">
            <div className="text-xs font-bold text-[#1B5E4B]">{schoolName} — الإذاعة المدرسية الصباحية</div>
            <h2 className="text-lg font-extrabold mt-1">{item.title}</h2>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#5A6577] mt-2">
              <span>التاريخ: <strong className="tabular-nums">{item.broadcast_date || '—'}</strong></span>
              {item.classroom_name && <span>الفصل: <strong>{item.classroom_name}</strong></span>}
              {item.supervisor_name && <span>المشرف: <strong>{item.supervisor_name}</strong></span>}
            </div>
          </div>

          <div className="space-y-3">
            {(item.segments || []).map((seg, i) => (
              <div key={i} className="rounded-lg border border-[#E2E6EC] p-3.5 bg-[#FAFBFC]">
                <div className="flex items-center justify-between text-xs font-bold text-[#1B5E4B] mb-1.5">
                  <span>{i + 1}. {seg.title}</span>
                  <span>
                    {seg.student_name ? `الطالب: ${seg.student_name}` : 'الطالب: ........................'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#1A202C] whitespace-pre-line">{seg.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="shrink-0 flex justify-end gap-2 px-5 py-3.5 border-t border-[#E2E6EC] bg-white print:hidden">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer">
            إغلاق
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة النص A4</span>
          </button>
        </div>
      </div>
    </div>
  );
}
