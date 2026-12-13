import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolExcellenceWorkspace from '../../Components/PrincipalDashboard/Excellence/SchoolExcellenceWorkspace';

export default function SchoolExcellence({
  schoolName,
  domains,
  maturityLevels,
  actionStatuses,
}) {
  return (
    <PrincipalLayout>
      <Head title="التميز المؤسسي والتقويم الذاتي (ETEC)" />
      <SchoolExcellenceWorkspace
        schoolName={schoolName}
        domains={domains}
        maturityLevels={maturityLevels}
        actionStatuses={actionStatuses}
      />
    </PrincipalLayout>
  );
}
