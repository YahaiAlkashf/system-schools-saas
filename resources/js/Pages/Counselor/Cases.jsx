import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorCasesWorkspace from '../../Components/CounselorDashboard/Cases/CounselorCasesWorkspace';

export default function Cases({ students }) {
  return (
    <CounselorLayout>
      <Head title="سجل الحالات السرية والجلسات - لوحة الموجّه الطلابي" />
      <CounselorCasesWorkspace students={students} />
    </CounselorLayout>
  );
}
