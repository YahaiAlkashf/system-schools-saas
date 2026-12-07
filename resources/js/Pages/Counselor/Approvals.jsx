import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorApprovalsWorkspace from '../../Components/CounselorDashboard/Approvals/CounselorApprovalsWorkspace';

export default function Approvals() {
  return (
    <CounselorLayout>
      <Head title="معاملات الاعتماد - لوحة الموجّه الطلابي" />
      <CounselorApprovalsWorkspace />
    </CounselorLayout>
  );
}
