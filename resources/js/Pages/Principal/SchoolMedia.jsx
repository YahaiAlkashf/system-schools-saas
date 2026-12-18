import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolMediaWorkspace from '../../Components/PrincipalDashboard/SchoolMedia/SchoolMediaWorkspace';

export default function SchoolMedia({ schoolName, statuses }) {
  return (
    <PrincipalLayout>
      <Head title="الإعلام المدرسي والاتصال المؤسسي" />
      <SchoolMediaWorkspace schoolName={schoolName} statuses={statuses} />
    </PrincipalLayout>
  );
}
