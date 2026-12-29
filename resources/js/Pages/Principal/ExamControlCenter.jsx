import React from 'react';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import ExamControlWorkspace from '../../Components/PrincipalDashboard/ExamControl/ExamControlWorkspace';

export default function ExamControlCenter({ school, enums }) {
    return (
        <PrincipalLayout>
            <Head title="مركز سجلات الاختبارات والكنترول (110 نموذجاً)" />
            <ExamControlWorkspace school={school} enums={enums} />
        </PrincipalLayout>
    );
}
