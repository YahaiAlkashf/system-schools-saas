import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { SAFETY_EMERGENCY_SCHEMAS } from '../../../Components/PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';

export default function SafetyEmergency() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الأمن والسلامة وخطط الطوارئ"
        pageSubtitle="تقويم خطط الإخلاء الفرضية، النقل والباص المدرسي، سجل الزوار، وتقارير الحوادث والأزمات الطارئة"
        department="finance_facilities"
        section="safety-emergency"
        schemas={SAFETY_EMERGENCY_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
