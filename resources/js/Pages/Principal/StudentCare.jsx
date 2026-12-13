import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import StudentCareWorkspace from '../../Components/PrincipalDashboard/StudentCare/StudentCareWorkspace';

export default function StudentCare({ schoolName, principalName, students, severities, iepStatuses }) {
  return (
    <PrincipalLayout>
      <Head title="الرعاية الطلابية التخصصية (التطوع • العيادة • IEP)" />
      <StudentCareWorkspace
        schoolName={schoolName}
        principalName={principalName}
        students={students}
        severities={severities}
        iepStatuses={iepStatuses}
      />
    </PrincipalLayout>
  );
}
