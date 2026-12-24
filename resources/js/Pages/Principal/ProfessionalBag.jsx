import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import ProfessionalBagWorkspace from '../../Components/PrincipalDashboard/ProfessionalBag/ProfessionalBagWorkspace';

export default function ProfessionalBag({ schoolName, sections, staffOptions = [] }) {
    return (
        <PrincipalLayout>
            <Head title="حقيبة بداية العام والانضباط والتطوير المهني" />
            <ProfessionalBagWorkspace
                schoolName={schoolName}
                sections={sections}
                staffOptions={staffOptions}
            />
        </PrincipalLayout>
    );
}
