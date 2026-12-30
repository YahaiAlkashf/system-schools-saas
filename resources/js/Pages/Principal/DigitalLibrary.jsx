import { useState } from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import DigitalLibraryWorkspace from '../../Components/PrincipalDashboard/DigitalLibrary/DigitalLibraryWorkspace';
import ReferenceLibraryTab from '../../Components/PrincipalDashboard/DigitalLibrary/ReferenceLibraryTab';

export default function DigitalLibrary({ schoolName, resourceTypes, referenceCollections = [] }) {
  const [activeTab, setActiveTab] = useState('reference');

  return (
    <PrincipalLayout>
      <Head title="المكتبة الرقمية ومستودع المعرفة" />

      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-2">
        <button
          type="button"
          onClick={() => setActiveTab('reference')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'reference'
              ? 'bg-[#1B5E4B] text-white'
              : 'text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
          }`}
        >
          المكتبة المرجعية الرسمية 1448هـ والكليشات (489)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('school')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
            activeTab === 'school'
              ? 'bg-[#1B5E4B] text-white'
              : 'text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
          }`}
        >
          موارد المدرسة المرفوعة
        </button>
      </div>

      {activeTab === 'reference' ? (
        <ReferenceLibraryTab collections={referenceCollections} />
      ) : (
        <DigitalLibraryWorkspace schoolName={schoolName} resourceTypes={resourceTypes} />
      )}
    </PrincipalLayout>
  );
}
