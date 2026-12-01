import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { BUILDING_MAINTENANCE_SCHEMAS } from '../../../Components/PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';

export default function BuildingMaintenance() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الصيانة وجاهزية المبنى المدرسي"
        pageSubtitle="سجلات المناوبة والإشراف اليومي، الصيانة الوقائية والنظافة، وتقارير جاهزية المبنى المدرسي"
        department="finance_facilities"
        section="building-maintenance"
        schemas={BUILDING_MAINTENANCE_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
