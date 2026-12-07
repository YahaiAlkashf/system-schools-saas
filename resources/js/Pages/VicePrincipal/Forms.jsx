import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';
import FormsWorkspace from '@/Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import FormGovernancePanel from '@/Components/VicePrincipalDashboard/Forms/FormGovernancePanel';
import { ALL_SCHEMAS, PAGES, schemasForKeys } from '@/Components/VicePrincipalDashboard/Forms/vpFormCatalog';

export default function Forms({
  pageKey,
  formKey,
  apiBase,
  headerDefaults,
  confidentialityOptions,
  channelOptions,
}) {
  const page = pageKey ? PAGES[pageKey] : null;
  const single = formKey ? ALL_SCHEMAS.find((schema) => schema.key === formKey) : null;

  const schemas = page ? schemasForKeys(page.formKeys) : single ? [single] : [];
  const title = page?.title || single?.title || 'نماذج الوكيل';
  const subtitle = page?.description || single?.subtitle || '';

  return (
    <VicePrincipalLayout>
      <Head title={title} />
      <FormsWorkspace
        pageTitle={title}
        pageSubtitle={subtitle}
        schemas={schemas}
        apiBase={apiBase}
        headerDefaults={headerDefaults}
        disableAutoCustomFetch
        hideIssueButton
        initialSchemaKey={single?.key}
        governanceSlot={(props) => (
          <FormGovernancePanel
            {...props}
            confidentialityOptions={confidentialityOptions}
            channelOptions={channelOptions}
          />
        )}
      />
    </VicePrincipalLayout>
  );
}
