import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VpStudentsDirectory from '../../Components/VicePrincipalDashboard/Staff/VpStudentsDirectory';

export default function Students({ students }) {
  return (
    <VicePrincipalLayout>
      <Head title="دليل الطلاب — وكيل المدرسة" />
      <VpStudentsDirectory students={students} />
    </VicePrincipalLayout>
  );
}
