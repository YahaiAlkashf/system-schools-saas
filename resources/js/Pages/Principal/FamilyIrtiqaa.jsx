import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import FamilyIrtiqaaWorkspace from '../../Components/PrincipalDashboard/FamilyIrtiqaa/FamilyIrtiqaaWorkspace';

export default function FamilyIrtiqaa({ schoolName, students }) {
    return (
        <PrincipalLayout>
            <Head title="المستشار الأسري وبطاقات التقدم «ارتقاء»" />
            <FamilyIrtiqaaWorkspace schoolName={schoolName} students={students} />
        </PrincipalLayout>
    );
}
