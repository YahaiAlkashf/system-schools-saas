import { useState } from 'react';
import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_SCHOOL_ATTENDANCE_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';
import AbsenceInquiriesPanel from '../../Components/VicePrincipalDashboard/AbsenceInquiries/AbsenceInquiriesPanel';

export default function SchoolAttendanceInquiries() {
  const [activeTab, setActiveTab] = useState('inquiries');

  return (
    <VicePrincipalLayout>
      <Head title="الدوام والمساءلات الإدارية - لوحة الوكيل" />

      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'inquiries'
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1] border border-[#E2E6EC] dark:border-[#2B3036]'
            }`}
          >
            استفسارات الغياب والردود (واتساب)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('forms')}
            className={`px-4 py-2 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'forms'
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1] border border-[#E2E6EC] dark:border-[#2B3036]'
            }`}
          >
            نماذج الدوام والمساءلات الرسمية
          </button>
        </div>

        {activeTab === 'inquiries' ? (
          <AbsenceInquiriesPanel />
        ) : (
          <FormsWorkspace
            pageTitle="الدوام والمساءلات الإدارية"
            pageSubtitle="سجل الدوام الرسمي، لفت النظر، المساءلة الإدارية، محضر الامتناع عن التوقيع، الاستدعاء الإداري، وتسليم المهام"
            schemas={VP_SCHOOL_ATTENDANCE_SCHEMAS}
            apiBase="/vice-principal/forms"
            filterBySchemaKeys
            submitForApprovalMode
            disableAutoCustomFetch
          />
        )}
      </div>
    </VicePrincipalLayout>
  );
}
