import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import CommerceWorkspace from '../../Components/SuperAdminDashboard/Commerce/CommerceWorkspace';

export default function Commerce({ schools, billingCycles, discountTypes, invoiceStatuses }) {
  return (
    <SuperAdminLayout>
      <Head title="المركز التجاري والفواتير (ZATCA)" />
      <CommerceWorkspace
        schools={schools}
        billingCycles={billingCycles}
        discountTypes={discountTypes}
        invoiceStatuses={invoiceStatuses}
      />
    </SuperAdminLayout>
  );
}
