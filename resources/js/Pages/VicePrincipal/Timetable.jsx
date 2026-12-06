import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';
import TimetableWorkspace from '@/Components/VicePrincipalDashboard/Timetable/TimetableWorkspace';

export default function Timetable({ initialData, schoolName, absenceTypes, baseUrl }) {
  return (
    <VicePrincipalLayout>
      <Head title="الجدول المدرسي وحصص الانتظار" />
      <TimetableWorkspace
        initialData={initialData}
        schoolName={schoolName}
        absenceTypes={absenceTypes || {}}
        baseUrl={baseUrl || '/vice-principal/timetable'}
      />
    </VicePrincipalLayout>
  );
}
