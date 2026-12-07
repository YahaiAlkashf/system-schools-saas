import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorHomeWorkspace from '../../Components/CounselorDashboard/Home/CounselorHomeWorkspace';

export default function Dashboard({ stats, recentRecords, healthAlertStudents, calendarSummary }) {
  return (
    <CounselorLayout>
      <Head title="الرئيسية - لوحة الموجّه الطلابي" />
      <CounselorHomeWorkspace
        stats={stats}
        recentRecords={recentRecords}
        healthAlertStudents={healthAlertStudents}
        calendarSummary={calendarSummary}
      />
    </CounselorLayout>
  );
}
