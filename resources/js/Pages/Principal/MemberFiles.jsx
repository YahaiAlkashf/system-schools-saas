import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import MemberFilesWorkspace from '../../Components/PrincipalDashboard/MemberFiles/MemberFilesWorkspace';

export default function MemberFiles() {
  return (
    <PrincipalLayout>
      <Head title="ملفات منسوبي المدرسة - لوحة المدير" />
      <MemberFilesWorkspace />
    </PrincipalLayout>
  );
}
