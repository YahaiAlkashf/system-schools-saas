import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import AcademicCalendarWorkspace from '@/Components/PrincipalDashboard/Calendar/AcademicCalendarWorkspace';

export default function AcademicCalendar({
  initialSummary,
  initialEvents = [],
  regions = [],
  sourceUrl,
}) {
  return (
    <PrincipalLayout>
      <Head title="التقويم الدراسي" />
      <AcademicCalendarWorkspace
        initialSummary={initialSummary}
        initialEvents={initialEvents}
        regions={regions}
        sourceUrl={sourceUrl}
      />
    </PrincipalLayout>
  );
}
