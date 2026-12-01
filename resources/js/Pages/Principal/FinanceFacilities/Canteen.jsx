import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { CANTEEN_SCHEMAS } from '../../../Components/PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';

export default function Canteen() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="المقصف المدرسي واشتراطاته الصحية"
        pageSubtitle="المتابعة اليومية والرقابة الصحية والغذائية للمقصف المدرسي والتزامه باللائحة المعتمدة"
        department="finance_facilities"
        section="canteen"
        schemas={CANTEEN_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
