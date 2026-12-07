import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorStudentsDirectory from '../../Components/CounselorDashboard/Students/CounselorStudentsDirectory';

export default function Students({ students }) {
  return (
    <CounselorLayout>
      <Head title="دليل الطلاب والحالات الصحية - لوحة الموجّه الطلابي" />
      <CounselorStudentsDirectory students={students} />
    </CounselorLayout>
  );
}
