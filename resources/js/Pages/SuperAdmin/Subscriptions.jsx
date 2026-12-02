import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import SubscriptionsWorkspace from '../../Components/SuperAdminDashboard/Subscriptions/SubscriptionsWorkspace';

export default function Subscriptions({ initialData }) {
  return (
    <SuperAdminLayout>
      <Head title="إدارة الاشتراكات السنوية" />
      <SubscriptionsWorkspace initialData={initialData} />
    </SuperAdminLayout>
  );
}
