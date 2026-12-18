import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import DailyOperationsWorkspace from '../../Components/PrincipalDashboard/DailyOperations/DailyOperationsWorkspace';

export default function DailyOperations({ schoolName, statuses }) {
    return (
        <PrincipalLayout>
            <Head title="غرفة العمليات اليومية والحاكم الذكي" />
            <DailyOperationsWorkspace schoolName={schoolName} statuses={statuses} />
        </PrincipalLayout>
    );
}
