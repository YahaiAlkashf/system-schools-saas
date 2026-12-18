import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import EarlyWarningWorkspace from '../../Components/PrincipalDashboard/EarlyWarning/EarlyWarningWorkspace';

export default function EarlyWarning({ schoolName, students, categories, riskLevels, statuses }) {
  return (
    <PrincipalLayout>
      <Head title="نظام نَبِّهْ للإنذار المبكر" />
      <EarlyWarningWorkspace
        schoolName={schoolName}
        students={students}
        categories={categories}
        riskLevels={riskLevels}
        statuses={statuses}
      />
    </PrincipalLayout>
  );
}
