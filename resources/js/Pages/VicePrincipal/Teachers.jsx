import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VpTeachersDirectory from '../../Components/VicePrincipalDashboard/Staff/VpTeachersDirectory';

export default function Teachers({ teachers }) {
  return (
    <VicePrincipalLayout>
      <Head title="دليل المعلمين — وكيل المدرسة" />
      <VpTeachersDirectory teachers={teachers} />
    </VicePrincipalLayout>
  );
}
