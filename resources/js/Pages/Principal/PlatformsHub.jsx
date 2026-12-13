import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import PlatformsHubWorkspace from '../../Components/PrincipalDashboard/PlatformsHub/PlatformsHubWorkspace';

export default function PlatformsHub({ schoolName, platforms, statuses }) {
  return (
    <PrincipalLayout>
      <Head title="المنصات الرسمية ومختبر رؤية 2030" />
      <PlatformsHubWorkspace schoolName={schoolName} platforms={platforms} statuses={statuses} />
    </PrincipalLayout>
  );
}
