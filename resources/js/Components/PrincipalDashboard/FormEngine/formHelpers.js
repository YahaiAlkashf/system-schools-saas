export function getHijriYear() {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', { year: 'numeric' }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    return y ? `${y}هـ` : '1448هـ';
  } catch {
    return '1448هـ';
  }
}

export function getTodayHijriDate() {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) {
      return `${y}/${m}/${d}هـ`;
    }
  } catch {
    // fallback below
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Determine whether a table section represents a list of staff/members
 * that should carry a structured per-member signature field (ready for future mobile app signing).
 */
export function isMemberTableSection(sec) {
  if (!sec || sec.type !== 'table') return false;
  if (sec.enableMemberSignatures === true) return true;
  if (sec.enableMemberSignatures === false) return false;
  return (sec.columns || []).some((col) => col.type === 'staff');
}

/**
 * Check if a table section already defines a signature column explicitly.
 */
export function findExplicitSignatureColumnKey(sec) {
  const col = (sec?.columns || []).find(
    (c) =>
      c.key === 'signature' ||
      c.key === 'sig' ||
      c.key === 'member_signature' ||
      String(c.label || '').includes('التوقيع')
  );
  return col ? col.key : null;
}

export function createDefaultMemberSignature(memberId = null) {
  return {
    member_id: memberId,
    member_type: 'staff',
    status: 'pending',
    signature_image: null,
    signed_at: null,
  };
}

export function createEmptyTableRow(columns = [], includeMemberSignature = false) {
  const row = {};
  columns.forEach((col) => {
    row[col.key] = col.defaultValue ?? '';
  });
  if (includeMemberSignature) {
    row._member_signature = createDefaultMemberSignature();
  }
  return row;
}

export function buildDefaultSignatureMeta(branding) {
  const defaultSig = branding?.signature_data || null;
  const primaryOption = Array.isArray(branding?.school_options) && branding.school_options.length > 0
    ? branding.school_options[0]
    : null;
  const stampDataUri = primaryOption?.stamp_data_uri || branding?.stamp_data_uri || null;
  const stampUrl = primaryOption?.stamp_url || branding?.stamp_url || null;

  return {
    includeIssuerSignature: Boolean(defaultSig),
    useDefaultSignature: true,
    issuerSignatureData: defaultSig,
    includeStamp: Boolean(stampDataUri || stampUrl),
    selectedSchoolKey: primaryOption?.key || 'primary',
    stampDataUri,
    stampUrl,
  };
}

export function resolveIssuerSignatureKey(schema) {
  const sigs = schema?.signatures || [];
  if (sigs.length === 0) return null;
  const byDefault = sigs.find((s) => s.defaultToPrincipal);
  if (byDefault) return byDefault.key;
  const byKey = sigs.find((s) => s.key === 'principal' || s.key === 'manager');
  if (byKey) return byKey.key;
  return sigs[sigs.length - 1].key;
}

export function buildInitialFormState(schema, user, branding = null) {
  const city = user?.school?.city;
  const principalName = user?.name || '';

  const headerMeta = {
    schoolName: user?.school?.name || '',
    regionName: city ? `إدارة التعليم بمنطقة ${city}` : 'إدارة التعليم بالمنطقة',
    academicYear: getHijriYear(),
    semester: 'الفصل الدراسي الأول',
    recordDate: getTodayHijriDate(),
  };

  const signatureMeta = buildDefaultSignatureMeta(branding);

  if (!schema) {
    return {
      headerMeta,
      fields: {},
      checkboxes: {},
      checklists: {},
      tables: {},
      textareas: {},
      signatures: {},
      signatureMeta,
    };
  }

  const fields = {};
  const checkboxes = {};
  const checklists = {};
  const tables = {};
  const textareas = {};

  (schema.sections || []).forEach((sec) => {
    if (sec.type === 'fields') {
      (sec.fields || []).forEach((f) => {
        if (f.defaultToPrincipal && principalName) {
          fields[f.name] = principalName;
        } else {
          fields[f.name] = f.defaultValue ?? '';
        }
      });
    } else if (sec.type === 'checkboxes') {
      checkboxes[sec.id] = Array.isArray(sec.defaultSelected) ? [...sec.defaultSelected] : [];
    } else if (sec.type === 'checklist') {
      checklists[sec.id] = (sec.items || []).map((item) => {
        const label = typeof item === 'string' ? item : item.label;
        return {
          label,
          choice: '',
          notes: '',
        };
      });
    } else if (sec.type === 'table') {
      const hasMemberSig = isMemberTableSection(sec);
      if (Array.isArray(sec.defaultData) && sec.defaultData.length > 0) {
        tables[sec.id] = sec.defaultData.map((r) => ({
          ...createEmptyTableRow(sec.columns, hasMemberSig),
          ...r,
          ...(hasMemberSig
            ? { _member_signature: r._member_signature || createDefaultMemberSignature() }
            : {}),
        }));
      } else {
        const count = sec.defaultRows ?? 4;
        tables[sec.id] = Array.from({ length: count }, () =>
          createEmptyTableRow(sec.columns, hasMemberSig)
        );
      }
    } else if (sec.type === 'textarea') {
      textareas[sec.id] = sec.defaultValue ?? '';
    }
  });

  const signatures = {};
  (schema.signatures || []).forEach((sig) => {
    signatures[sig.key] = sig.defaultToPrincipal ? principalName : (sig.defaultName ?? '');
  });

  return {
    headerMeta,
    fields,
    checkboxes,
    checklists,
    tables,
    textareas,
    signatures,
    signatureMeta,
  };
}

export function hydrateFormStateFromRecord(schema, record, user, branding = null) {
  const base = buildInitialFormState(schema, user, branding);
  const meta = record.header_meta || {};
  const payload = record.payload || {};
  const savedSigMeta = payload.signatureMeta || {};

  // Ensure loaded member table rows carry _member_signature for future mobile app signing
  const mergedTables = { ...base.tables, ...(payload.tables || {}) };
  (schema?.sections || []).forEach((sec) => {
    if (isMemberTableSection(sec) && Array.isArray(mergedTables[sec.id])) {
      mergedTables[sec.id] = mergedTables[sec.id].map((row) => ({
        ...row,
        _member_signature: row._member_signature || createDefaultMemberSignature(),
      }));
    }
  });

  const useDefaultSig = savedSigMeta.useDefaultSignature ?? true;
  const resolvedIssuerSig = useDefaultSig
    ? (branding?.signature_data || savedSigMeta.issuerSignatureData || null)
    : (savedSigMeta.issuerSignatureData || null);

  return {
    headerMeta: {
      schoolName: meta.schoolName ?? base.headerMeta.schoolName,
      regionName: meta.regionName ?? base.headerMeta.regionName,
      academicYear: record.academic_year || meta.academicYear || base.headerMeta.academicYear,
      semester: record.semester || meta.semester || base.headerMeta.semester,
      recordDate: record.record_date || meta.recordDate || base.headerMeta.recordDate,
    },
    fields: { ...base.fields, ...(payload.fields || {}) },
    checkboxes: { ...base.checkboxes, ...(payload.checkboxes || {}) },
    checklists: { ...base.checklists, ...(payload.checklists || {}) },
    tables: mergedTables,
    textareas: { ...base.textareas, ...(payload.textareas || {}) },
    signatures: { ...base.signatures, ...(payload.signatures || {}) },
    signatureMeta: (() => {
      const selectedKey = savedSigMeta.selectedSchoolKey || 'primary';
      const matchedOpt = Array.isArray(branding?.school_options)
        ? branding.school_options.find((o) => o.key === selectedKey) || branding.school_options[0]
        : null;
      const resolvedStampDataUri =
        matchedOpt?.stamp_data_uri || savedSigMeta.stampDataUri || branding?.stamp_data_uri || null;
      const resolvedStampUrl =
        matchedOpt?.stamp_url || savedSigMeta.stampUrl || branding?.stamp_url || null;

      return {
        includeIssuerSignature:
          savedSigMeta.includeIssuerSignature ?? Boolean(resolvedIssuerSig),
        useDefaultSignature: useDefaultSig,
        issuerSignatureData: resolvedIssuerSig,
        selectedSchoolKey: matchedOpt?.key || selectedKey,
        includeStamp:
          savedSigMeta.stampExplicitlyDisabled === true
            ? false
            : savedSigMeta.includeStamp === true
              ? true
              : Boolean(resolvedStampDataUri || resolvedStampUrl),
        stampDataUri: resolvedStampDataUri,
        stampUrl: resolvedStampUrl,
      };
    })(),
  };
}

export function extractSubjectName(schema, formState) {
  if (!schema || !formState) return '';
  if (schema.subjectField && formState.fields?.[schema.subjectField]) {
    return String(formState.fields[schema.subjectField]).trim();
  }
  const firstFieldsSection = (schema.sections || []).find((s) => s.type === 'fields');
  const firstField = firstFieldsSection?.fields?.[0];
  if (firstField && formState.fields?.[firstField.name]) {
    return String(formState.fields[firstField.name]).trim();
  }
  return '';
}
