import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import ComplianceOnePagerA4 from '../../Components/PrincipalDashboard/Compliance/ComplianceOnePagerA4';
import ComplianceMatrixGrid from '../../Components/PrincipalDashboard/Compliance/ComplianceMatrixGrid';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function ComplianceCenter({
  schoolName = '',
  ministryCode = '',
  version = '1448.1',
  matrix = [],
  acknowledgment = null,
  schoolAcksCount = 0,
}) {
  return (
    <PrincipalLayout>
      <Head title="مركز التوافق التنظيمي وإخلاء المسؤولية" />

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <ShieldCheckIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              مركز التوافق التنظيمي وإخلاء المسؤولية
            </h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              مرجعية الأنظمة الوزارية (نور • مدرستي • فارس • حضوري) وحماية البيانات الشخصية (PDPL / سدايا).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-900">
            الموثقون بالمدرسة: {schoolAcksCount}
          </span>
        </div>
      </div>

      <ComplianceOnePagerA4
        schoolName={schoolName}
        ministryCode={ministryCode}
        version={version}
        acknowledgment={acknowledgment}
        matrix={matrix}
      />

      <ComplianceMatrixGrid matrix={matrix} />
    </PrincipalLayout>
  );
}
