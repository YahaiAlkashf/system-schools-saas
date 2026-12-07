import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VpApprovalsWorkspace from '../../Components/VicePrincipalDashboard/Approvals/VpApprovalsWorkspace';

export default function Approvals() {
  return (
    <VicePrincipalLayout>
      <Head title="معاملات الاعتماد - لوحة الوكيل" />
      <VpApprovalsWorkspace />
    </VicePrincipalLayout>
  );
}
