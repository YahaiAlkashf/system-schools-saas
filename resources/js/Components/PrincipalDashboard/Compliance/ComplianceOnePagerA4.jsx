import { PrinterIcon } from '@heroicons/react/24/outline';

export default function ComplianceOnePagerA4({ schoolName, ministryCode, version, acknowledgment, matrix = [] }) {
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-6 print:border-0 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex items-center gap-3">
          <img src="/images/brand/moe-logo.jpeg" alt="وزارة التعليم" className="h-12 w-auto object-contain rounded bg-white p-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ملف التعريف والتوافق التنظيمي (One-Pager A4)
            </h3>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              {schoolName} {ministryCode ? `• الرقم الوزاري: ${ministryCode}` : ''} • الإصدار التنظيمي: {version}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <img src="/images/brand/midrak-logo.jpg" alt="منصة مدراك" className="h-12 w-auto object-contain rounded bg-white p-0.5" />
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة ملف التعريف A4</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-xs">
        <div className="p-3.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C]/50 border border-[#D1E7DD] dark:border-[#2B4A3E]">
          <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE] mb-1">طبيعة المنصة</div>
          <p className="text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
            أداة أتمتة مدرسية لتنظيم الحقائب والسجلات والشواهد الإدارية، تعمل بتكامل كامل دون استبدال الأنظمة الوزارية.
          </p>
        </div>
        <div className="p-3.5 rounded-lg bg-[#EEF2F7] dark:bg-[#1E293B]/60 border border-[#CBD5E1] dark:border-[#334155]">
          <div className="font-bold text-[#1E3A5F] dark:text-[#93C5FD] mb-1">حماية البيانات والخصوصية</div>
          <p className="text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
            عزل تام لبيانات المدرسة، صلاحيات مقيدة للسجلات السرية (الصحة والتوجيه)، وسجل تدقيق شامل متوافق مع PDPL.
          </p>
        </div>
        <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
          <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">حالة التوثيق النظامي</div>
          <p className="text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
            {acknowledgment
              ? `تم التوثيق الإلكتروني بتاريخ ${acknowledgment.accepted_at} (الإصدار ${acknowledgment.version}).`
              : 'بانتظار توثيق الإقرار التنظيمي من قبل مدير المدرسة.'}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-dashed border-[#E2E6EC] dark:border-[#2B3036] text-[11px] text-[#5A6577] dark:text-[#9AA3AF] flex items-center justify-between">
        <span>إجمالي الضوابط المطبقة في الكود: {matrix.length} ضابطاً تنظيمياً</span>
        <span>منصة مِدراك — التحول الرقمي في التعليم</span>
      </div>
    </div>
  );
}
