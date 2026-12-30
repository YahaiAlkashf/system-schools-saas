import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import TimetableWorkspace from '../../Components/PrincipalDashboard/Timetable/TimetableWorkspace';
import TimetableGovernanceBar from '../../Components/PrincipalDashboard/Timetable/TimetableGovernanceBar';

export default function Timetable({ initialData, schoolName }) {
  return (
    <PrincipalLayout>
      <Head title="الجدول المدرسي وحصص الانتظار" />
      <TimetableGovernanceBar initialData={initialData} />
      <TimetableWorkspace initialData={initialData} schoolName={schoolName} />
    </PrincipalLayout>
  );
}
