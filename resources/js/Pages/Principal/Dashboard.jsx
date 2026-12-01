import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import PrincipalHomeWorkspace from '@/Components/PrincipalDashboard/Dashboard/PrincipalHomeWorkspace';

export default function Dashboard({ stats }) {
  return (
    <PrincipalLayout>
      <Head title="لوحة تحكم مدير المدرسة" />
      <PrincipalHomeWorkspace stats={stats} />
    </PrincipalLayout>
  );
}
