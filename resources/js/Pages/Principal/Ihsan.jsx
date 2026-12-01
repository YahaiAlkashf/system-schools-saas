import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import IhsanWorkspace from '@/Components/PrincipalDashboard/Ihsan/IhsanWorkspace';

export default function Ihsan({
  initialCampaigns = [],
  initialActiveCampaignId,
  initialBoard,
  students = [],
  schoolName,
}) {
  return (
    <PrincipalLayout>
      <Head title="منصة إحسان المدرسية" />
      <IhsanWorkspace
        initialCampaigns={initialCampaigns}
        initialActiveCampaignId={initialActiveCampaignId}
        initialBoard={initialBoard}
        students={students}
        schoolName={schoolName}
      />
    </PrincipalLayout>
  );
}
