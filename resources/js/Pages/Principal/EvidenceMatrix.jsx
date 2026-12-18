import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import EvidenceMatrixWorkspace from '../../Components/PrincipalDashboard/Excellence/EvidenceMatrixWorkspace';

export default function EvidenceMatrix({ schoolName }) {
    return (
        <PrincipalLayout>
            <Head title="مصفوفة ربط الشواهد والمؤشرات المبتكرة" />
            <EvidenceMatrixWorkspace schoolName={schoolName} />
        </PrincipalLayout>
    );
}
