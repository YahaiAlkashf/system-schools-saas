import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import ArchiveWorkspace from '@/Components/Approvals/ArchiveWorkspace';

export default function Archive({ records, statusOptions, baseUrl, printBaseUrl }) {
  return (
    <PrincipalLayout>
      <Head title="الأرشيف والطباعة" />

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5">
        <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">الأرشيف والطباعة الرسمية</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1 leading-6">
          المستندات المعتمدة والمغلقة والمحالة، وكل نسخة طباعة تحمل الترويسة الرسمية والتواقيع وختم المدرسة ورمز تحقق.
        </p>
      </div>

      <ArchiveWorkspace
        initialRecords={records}
        statusOptions={statusOptions}
        baseUrl={baseUrl}
        printBaseUrl={printBaseUrl}
      />
    </PrincipalLayout>
  );
}
