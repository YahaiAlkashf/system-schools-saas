import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SpecializedLabsWorkspace from '../../Components/PrincipalDashboard/SpecializedLabs/SpecializedLabsWorkspace';

export default function SpecializedLabs({ schoolName, tracks }) {
    return (
        <PrincipalLayout>
            <Head title="مختبرات التدريب التخصصية" />
            <SpecializedLabsWorkspace schoolName={schoolName} tracks={tracks} />
        </PrincipalLayout>
    );
}
