import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorStudentIntakeWorkspace from '../../Components/CounselorDashboard/StudentIntake/CounselorStudentIntakeWorkspace';

export default function StudentIntake({ students, schoolName }) {
  return (
    <CounselorLayout>
      <Head title="استمارة بيانات الطالب الشاملة - لوحة الموجّه الطلابي" />
      <CounselorStudentIntakeWorkspace students={students} schoolName={schoolName} />
    </CounselorLayout>
  );
}
