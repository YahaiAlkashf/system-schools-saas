import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { STAFF_AFFAIRS_SCHEMAS } from '../../../Components/PrincipalDashboard/HumanResources/humanResourcesSchemas';

export default function StaffAffairs() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="التشكيلات وشؤون الموظفين"
        pageSubtitle="قيد الصادر والوارد، التشكيلات وحصر العجز والزيادة، المساءلات السرية، الخطابات الرسمية، والمباشرة وإخلاء الطرف"
        department="human_resources"
        section="staff-affairs"
        schemas={STAFF_AFFAIRS_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
