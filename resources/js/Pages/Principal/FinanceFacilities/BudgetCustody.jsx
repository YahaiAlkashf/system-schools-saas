import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { BUDGET_CUSTODY_SCHEMAS } from '../../../Components/PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';

export default function BudgetCustody() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الميزانية التشغيلية وأوجه الصرف والعهد"
        pageSubtitle="سجل الصندوق المدرسي والميزانية التشغيلية، تسليم واستلام العهد، الجرد السنوي، والاحتياج والرجيع"
        department="finance_facilities"
        section="budget-custody"
        schemas={BUDGET_CUSTODY_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
