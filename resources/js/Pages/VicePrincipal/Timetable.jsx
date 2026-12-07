import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VpTimetableWorkspace from '../../Components/VicePrincipalDashboard/Timetable/VpTimetableWorkspace';

export default function Timetable({ initialData, schoolName }) {
  return (
    <VicePrincipalLayout>
      <Head title="الجدول وحصص الانتظار — وكيل المدرسة" />
      <VpTimetableWorkspace initialData={initialData} schoolName={schoolName} />
    </VicePrincipalLayout>
  );
}
