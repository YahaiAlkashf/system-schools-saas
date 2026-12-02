import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import TrialsWorkspace from '../../Components/SuperAdminDashboard/Trials/TrialsWorkspace';

export default function Trials({ initialData }) {
  return (
    <SuperAdminLayout>
      <Head title="الحسابات التجريبية" />
      <TrialsWorkspace initialData={initialData} />
    </SuperAdminLayout>
  );
}
