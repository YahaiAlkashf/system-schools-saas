import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VpCalendarWorkspace from '../../Components/VicePrincipalDashboard/Calendar/VpCalendarWorkspace';

export default function Calendar({ initialSummary, initialEvents }) {
  return (
    <VicePrincipalLayout>
      <Head title="التقويم الدراسي — وكيل المدرسة" />
      <VpCalendarWorkspace initialSummary={initialSummary} initialEvents={initialEvents} />
    </VicePrincipalLayout>
  );
}
