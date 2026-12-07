import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import PrincipalApprovalsWorkspace from '../../Components/PrincipalDashboard/Approvals/PrincipalApprovalsWorkspace';

export default function Approvals() {
  return (
    <PrincipalLayout>
      <Head title="طلبات اعتماد الوكلاء - لوحة المدير" />
      <PrincipalApprovalsWorkspace />
    </PrincipalLayout>
  );
}
