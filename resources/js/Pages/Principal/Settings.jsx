import { useState } from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import PrincipalSettingsWorkspace from '../../Components/PrincipalDashboard/Settings/PrincipalSettingsWorkspace';
import SchoolIdentityCard from '../../Components/PrincipalDashboard/Settings/SchoolIdentityCard';
import SchoolDataExportCard from '../../Components/PrincipalDashboard/Settings/SchoolDataExportCard';
import ComplexBranchesSettingsCard from '../../Components/PrincipalDashboard/Settings/ComplexBranchesSettingsCard';
import SchoolAiSettingsCard from '../../Components/PrincipalDashboard/Settings/SchoolAiSettingsCard';

export default function Settings({
  school,
  userSignature,
  educationTracks = [],
  schoolSectors = [],
  aiSetting = {},
  aiProviders = [],
}) {
  const [isComplex, setIsComplex] = useState(
    Boolean(school?.is_complex) || (Array.isArray(school?.branches) && school.branches.length > 0)
  );

  return (
    <PrincipalLayout>
      <Head title="الإعدادات والهوية والتوقيع والختم" />
      <PrincipalSettingsWorkspace school={school} userSignature={userSignature} />
      <SchoolIdentityCard
        school={school}
        educationTracks={educationTracks}
        schoolSectors={schoolSectors}
        isComplex={isComplex}
        onToggleComplex={setIsComplex}
      />
      <SchoolDataExportCard schoolName={school?.name} />
      <ComplexBranchesSettingsCard school={school} isComplex={isComplex} />
      <SchoolAiSettingsCard aiSetting={aiSetting} aiProviders={aiProviders} />
    </PrincipalLayout>
  );
}
