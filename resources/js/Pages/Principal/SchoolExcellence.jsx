import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolExcellenceWorkspace from '../../Components/PrincipalDashboard/Excellence/SchoolExcellenceWorkspace';
import VisitWhatIfSimulator from '../../Components/PrincipalDashboard/Excellence/VisitWhatIfSimulator';

export default function SchoolExcellence({
  schoolName,
  domains,
  maturityLevels,
  actionStatuses,
}) {
  return (
    <PrincipalLayout>
      <Head title="التميز المؤسسي والتقويم الذاتي (ETEC)" />
      <VisitWhatIfSimulator schoolName={schoolName} domains={domains} />
      <SchoolExcellenceWorkspace
        schoolName={schoolName}
        domains={domains}
        maturityLevels={maturityLevels}
        actionStatuses={actionStatuses}
      />
    </PrincipalLayout>
  );
}
