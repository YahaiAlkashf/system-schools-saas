import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import PrincipalSettingsWorkspace from '@/Components/PrincipalDashboard/Settings/PrincipalSettingsWorkspace';
import SchoolHeaderCard from '@/Components/PrincipalDashboard/Settings/SchoolHeaderCard';

export default function Settings({ school, userSignature }) {
  return (
    <PrincipalLayout>
      <Head title="الإعدادات والتوقيع والختم" />
      <PrincipalSettingsWorkspace school={school} userSignature={userSignature} />
      <SchoolHeaderCard school={school} />
    </PrincipalLayout>
  );
}
