import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import QuduratAcademyWorkspace from '../../Components/PrincipalDashboard/Qudurat/QuduratAcademyWorkspace';

export default function QuduratAcademy({ schoolName, tracks, difficulties }) {
    return (
        <PrincipalLayout>
            <Head title="أكاديمية القدرات والتحصيلي" />
            <QuduratAcademyWorkspace
                schoolName={schoolName}
                tracks={tracks}
                difficulties={difficulties}
            />
        </PrincipalLayout>
    );
}
