import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolFundAxesWorkspace from '../../Components/PrincipalDashboard/Finance/SchoolFundAxesWorkspace';

export default function SchoolFundAxes({ schoolName }) {
    return (
        <PrincipalLayout>
            <Head title="الصندوق المدرسي (17 محوراً)" />
            <SchoolFundAxesWorkspace schoolName={schoolName} />
        </PrincipalLayout>
    );
}
