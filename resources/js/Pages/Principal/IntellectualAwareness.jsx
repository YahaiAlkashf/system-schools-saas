import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import IntellectualAwarenessWorkspace from '../../Components/PrincipalDashboard/IntellectualAwareness/IntellectualAwarenessWorkspace';

export default function IntellectualAwareness({ schoolName, principalName, directorate, enums }) {
    return (
        <PrincipalLayout>
            <Head title="حقيبة مِدراك للوعي الفكري" />
            <IntellectualAwarenessWorkspace
                schoolName={schoolName}
                principalName={principalName}
                directorate={directorate}
                enums={enums}
            />
        </PrincipalLayout>
    );
}
