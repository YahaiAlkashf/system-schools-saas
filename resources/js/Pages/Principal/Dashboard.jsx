import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import PrincipalHomeWorkspace from '@/Components/PrincipalDashboard/Dashboard/PrincipalHomeWorkspace';
import ExecutiveAlertsPanel from '@/Components/PrincipalDashboard/Dashboard/ExecutiveAlertsPanel';
import StaffDistributionChart from '@/Components/PrincipalDashboard/Dashboard/StaffDistributionChart';
import ToolkitsReadinessWidget from '@/Components/PrincipalDashboard/Dashboard/ToolkitsReadinessWidget';

export default function Dashboard({ stats }) {
  return (
    <PrincipalLayout>
      <Head title="لوحة تحكم مدير المدرسة" />
      <ExecutiveAlertsPanel alerts={stats?.executive_alerts} />
      <PrincipalHomeWorkspace stats={stats} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <StaffDistributionChart distribution={stats?.staff_distribution} />
        </div>
        <ToolkitsReadinessWidget readiness={stats?.toolkits_readiness} />
      </div>
    </PrincipalLayout>
  );
}
