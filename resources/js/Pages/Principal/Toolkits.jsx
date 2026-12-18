import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import ToolkitsWorkspace from '../../Components/PrincipalDashboard/Toolkits/ToolkitsWorkspace';

export default function Toolkits({ schoolName, roles, staff }) {
    return (
        <PrincipalLayout>
            <Head title="إدارة الحقائب التنظيمية والصلاحيات" />
            <ToolkitsWorkspace schoolName={schoolName} roles={roles} staff={staff} />
        </PrincipalLayout>
    );
}
