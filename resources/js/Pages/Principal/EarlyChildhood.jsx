import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import EarlyChildhoodWorkspace from '../../Components/PrincipalDashboard/EarlyChildhood/EarlyChildhoodWorkspace';

export default function EarlyChildhood({ schoolName, domains, masteryLevels }) {
    return (
        <PrincipalLayout>
            <Head title="مختبر الطفولة المبكرة والتهيئة الحسية" />
            <EarlyChildhoodWorkspace
                schoolName={schoolName}
                domains={domains}
                masteryLevels={masteryLevels}
            />
        </PrincipalLayout>
    );
}
