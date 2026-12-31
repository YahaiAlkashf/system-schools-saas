import { ArrowDownTrayIcon, CircleStackIcon } from '@heroicons/react/24/outline';

export default function SchoolDataExportCard({ schoolName = '' }) {
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
            <CircleStackIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              سحب وتصدير بيانات المدرسة الكاملة (نسخة احتياطية شاملة ZIP)
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5 leading-relaxed">
              تصدير فوري لجميع بيانات <strong>{schoolName}</strong> بضغطة زر واحدة (الطلاب، المنسوبون، الجداول، السجلات والنماذج، الاجتماعات، التدريب، والملفات المنظمة) بصيغة ZIP شاملة.
            </p>
          </div>
        </div>

        <a
          href="/principal/settings/export-data"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold shrink-0"
        >
          <ArrowDownTrayIcon className="w-4 h-4" />
          <span>سحب بيانات المدرسة كاملة (ZIP)</span>
        </a>
      </div>
    </div>
  );
}
