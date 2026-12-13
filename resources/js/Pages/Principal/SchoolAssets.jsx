import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolAssetsWorkspace from '../../Components/PrincipalDashboard/FinanceOperations/SchoolAssetsWorkspace';

export default function SchoolAssets({
  schoolName,
  staff,
  categories,
  conditions,
}) {
  return (
    <PrincipalLayout>
      <Head title="جرد الأصول والعُهد (QR)" />
      <SchoolAssetsWorkspace
        schoolName={schoolName}
        staff={staff}
        categories={categories}
        conditions={conditions}
      />
    </PrincipalLayout>
  );
}
