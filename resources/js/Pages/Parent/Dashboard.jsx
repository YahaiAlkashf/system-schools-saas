import { useState } from 'react';
import { Head } from '@inertiajs/react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSelectorTabs from '../../Components/ParentDashboard/ChildSelectorTabs';
import LeaveRequestsPanel from '../../Components/ParentDashboard/LeaveRequestsPanel';
import ParentMessagesPanel from '../../Components/ParentDashboard/ParentMessagesPanel';

export default function Dashboard({
  schoolName = '',
  children = [],
  leaveRequests = [],
  messages = [],
}) {
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || null);

  return (
    <ParentLayout schoolName={schoolName}>
      <Head title="بوابة ولي الأمر والأسرة" />
      <ChildSelectorTabs
        childrenList={children}
        selectedId={selectedChildId}
        onSelect={setSelectedChildId}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <LeaveRequestsPanel childrenList={children} initialRequests={leaveRequests} />
        <ParentMessagesPanel childrenList={children} initialMessages={messages} />
      </div>
    </ParentLayout>
  );
}
