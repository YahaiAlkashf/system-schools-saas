import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import TimetableWorkspace from '../../Components/PrincipalDashboard/Timetable/TimetableWorkspace';

export default function Timetable({ initialData, schoolName }) {
  return (
    <PrincipalLayout>
      <Head title="الجدول المدرسي وحصص الانتظار" />
      <TimetableWorkspace initialData={initialData} schoolName={schoolName} />
    </PrincipalLayout>
  );
}
