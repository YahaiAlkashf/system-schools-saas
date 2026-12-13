import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import FinanceOperationsWorkspace from '../../Components/PrincipalDashboard/FinanceOperations/FinanceOperationsWorkspace';

export default function FinanceOperations({
  schoolName,
  budgetCategories,
  transactionTypes,
  paymentMethods,
  vendorCategories,
}) {
  return (
    <PrincipalLayout>
      <Head title="الميزانية والعمليات المالية" />
      <FinanceOperationsWorkspace
        schoolName={schoolName}
        budgetCategories={budgetCategories}
        transactionTypes={transactionTypes}
        paymentMethods={paymentMethods}
        vendorCategories={vendorCategories}
      />
    </PrincipalLayout>
  );
}
