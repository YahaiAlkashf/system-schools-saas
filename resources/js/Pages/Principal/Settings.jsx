import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import PrincipalSettingsWorkspace from '../../Components/PrincipalDashboard/Settings/PrincipalSettingsWorkspace';
import SchoolIdentityCard from '../../Components/PrincipalDashboard/Settings/SchoolIdentityCard';

export default function Settings({ school, userSignature, educationTracks = [], schoolSectors = [] }) {
  return (
    <PrincipalLayout>
      <Head title="الإعدادات والهوية والتوقيع والختم" />
      <PrincipalSettingsWorkspace school={school} userSignature={userSignature} />
      <SchoolIdentityCard
        school={school}
        educationTracks={educationTracks}
        schoolSectors={schoolSectors}
      />
    </PrincipalLayout>
  );
}
