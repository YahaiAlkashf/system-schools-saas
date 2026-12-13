import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import CurriculumPortalWorkspace from '../../Components/PrincipalDashboard/CurriculumPortal/CurriculumPortalWorkspace';

export default function CurriculumPortal({ schoolName, tracks }) {
  return (
    <PrincipalLayout>
      <Head title="بوابة المناهج والخطط الفصلية" />
      <CurriculumPortalWorkspace schoolName={schoolName} tracks={tracks} />
    </PrincipalLayout>
  );
}
