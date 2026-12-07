import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VicePrincipalHomeWorkspace from '../../Components/VicePrincipalDashboard/Dashboard/VicePrincipalHomeWorkspace';

export default function Dashboard({ stats }) {
  return (
    <VicePrincipalLayout>
      <Head title="لوحة تحكم وكيل المدرسة" />
      <VicePrincipalHomeWorkspace stats={stats} />
    </VicePrincipalLayout>
  );
}
