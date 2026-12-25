import { useMemo, useState } from 'react';
import { usePage } from '@inertiajs/react';

/**
 * Shared hook for selecting which school (and its official stamp) to apply
 * on printable documents, certificates, drafts, and approvals in a school complex.
 */
export function useSchoolStampSelector(fallbackSchoolName = '', initialKey = 'primary') {
  const { auth } = usePage().props;
  const branding = auth?.branding || {};
  const userSchool = auth?.user?.school || {};

  const schoolOptions = useMemo(() => {
    if (Array.isArray(branding.school_options) && branding.school_options.length > 0) {
      return branding.school_options;
    }

    return [
      {
        key: 'primary',
        branch_id: null,
        name: fallbackSchoolName || userSchool.name || '',
        ministry_code: userSchool.ministry_code || '',
        is_primary: true,
        has_stamp: Boolean(branding.stamp_data_uri || branding.stamp_url),
        stamp_url: branding.stamp_url || null,
        stamp_data_uri: branding.stamp_data_uri || null,
      },
    ];
  }, [
    branding.school_options,
    branding.stamp_data_uri,
    branding.stamp_url,
    fallbackSchoolName,
    userSchool.name,
    userSchool.ministry_code,
  ]);

  const [selectedKey, setSelectedKey] = useState(initialKey || 'primary');

  const selectedSchool = useMemo(
    () => schoolOptions.find((opt) => opt.key === selectedKey) || schoolOptions[0] || null,
    [schoolOptions, selectedKey]
  );

  const activeSchoolName = selectedSchool?.name || fallbackSchoolName || userSchool.name || '';
  const activeMinistryCode = selectedSchool?.ministry_code || '';
  const activeStampSrc = selectedSchool?.stamp_data_uri || selectedSchool?.stamp_url || null;

  return {
    branding,
    schoolOptions,
    isComplex: schoolOptions.length > 1,
    selectedKey: selectedSchool?.key || 'primary',
    setSelectedKey,
    selectedSchool,
    activeSchoolName,
    activeMinistryCode,
    activeStampSrc,
    signatureSrc: branding.signature_data || null,
  };
}
