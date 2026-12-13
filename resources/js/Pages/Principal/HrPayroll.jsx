import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import HrPayrollWorkspace from '../../Components/PrincipalDashboard/HrPayroll/HrPayrollWorkspace';

export default function HrPayroll({ schoolName, staff, ranks, leaveTypes, leaveStatuses }) {
  return (
    <PrincipalLayout>
      <Head title="الموارد البشرية والمسيرات المالية" />
      <HrPayrollWorkspace
        schoolName={schoolName}
        staff={staff}
        ranks={ranks}
        leaveTypes={leaveTypes}
        leaveStatuses={leaveStatuses}
      />
    </PrincipalLayout>
  );
}
