import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorCalendarWorkspace from '../../Components/CounselorDashboard/Calendar/CounselorCalendarWorkspace';

export default function Calendar({ initialSummary, initialEvents }) {
  return (
    <CounselorLayout>
      <Head title="التقويم الدراسي - لوحة الموجّه الطلابي" />
      <CounselorCalendarWorkspace initialSummary={initialSummary} initialEvents={initialEvents} />
    </CounselorLayout>
  );
}
