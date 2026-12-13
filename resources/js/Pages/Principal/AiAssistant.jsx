import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import AiAssistantWorkspace from '../../Components/PrincipalDashboard/AiAssistant/AiAssistantWorkspace';

export default function AiAssistant({ schoolName, geminiConfigured, geminiModel, tools }) {
  return (
    <PrincipalLayout>
      <Head title="مساعد الذكاء الاصطناعي (Gemini)" />
      <AiAssistantWorkspace
        schoolName={schoolName}
        geminiConfigured={geminiConfigured}
        geminiModel={geminiModel}
        tools={tools}
      />
    </PrincipalLayout>
  );
}
