import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import ExecutiveAlertsPanel from '@/Components/PrincipalDashboard/Dashboard/ExecutiveAlertsPanel';
import DashboardStatsStrip from '@/Components/PrincipalDashboard/Dashboard/DashboardStatsStrip';
import DashboardChartsGrid from '@/Components/PrincipalDashboard/Dashboard/DashboardChartsGrid';
import ToolkitsReadinessWidget from '@/Components/PrincipalDashboard/Dashboard/ToolkitsReadinessWidget';
import DashboardIhsanCard from '@/Components/PrincipalDashboard/Dashboard/DashboardIhsanCard';
import StaffDistributionChart from '@/Components/PrincipalDashboard/Dashboard/StaffDistributionChart';
import PrincipalHomeWorkspace from '@/Components/PrincipalDashboard/Dashboard/PrincipalHomeWorkspace';

export default function Dashboard({ stats }) {
  return (
    <PrincipalLayout>
      <Head title="لوحة تحكم مدير المدرسة" />

      {/* Priority Operational Alerts */}
      <ExecutiveAlertsPanel alerts={stats?.executive_alerts} />

      {/* Core School KPIs */}
      <DashboardStatsStrip stats={stats} />

      {/* Interactive Analytics Charts */}
      <DashboardChartsGrid
        stats={stats}
        readinessWidget={<ToolkitsReadinessWidget readiness={stats?.toolkits_readiness} />}
        ihsanCard={<DashboardIhsanCard ihsan={stats?.ihsan} />}
      />

      {/* Unified 12-Category Staff Distribution */}
      <StaffDistributionChart distribution={stats?.staff_distribution} />

      {/* Academic Calendar & Quick Shortcuts */}
      <PrincipalHomeWorkspace />
    </PrincipalLayout>
  );
}
