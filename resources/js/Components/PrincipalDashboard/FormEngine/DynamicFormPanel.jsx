import { useState } from 'react';
import { Link } from '@inertiajs/react';
import SignaturePad from '../Common/SignaturePad';
import SchoolStampSelector from '../../Common/SchoolStampSelector';
import {
  createDefaultMemberSignature,
  createEmptyTableRow,
  isMemberTableSection,
} from './formHelpers';

const inputClass =
  'w-full px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function DynamicFormPanel({
  schema,
  formState,
  onChange,
  onResetDefaults,
  onSave,
  saving,
  savingMode,
  activeRecord,
  formError,
  staffOptions = [],
  studentOptions = [],
  branding = null,
  onPrintPdf,
  onDownloadWord,
  submitStatus = 'issued',
  submitLabel = 'اعتماد وحفظ',
  submitLoadingLabel = 'جاري الاعتماد...',
  submitIcon = 'verified',
  isReadOnly = false,
}) {
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const [editingSignature, setEditingSignature] = useState(false);

  if (!schema || !formState) return null;

  const updateHeader = (key, value) => {
    onChange((prev) => ({
      ...prev,
      headerMeta: { ...prev.headerMeta, [key]: value },
    }));
  };

  const updateField = (name, value) => {
    onChange((prev) => ({
      ...prev,
      fields: { ...prev.fields, [name]: value },
    }));
  };

  const toggleCheckbox = (sectionId, option) => {
    onChange((prev) => {
      const current = prev.checkboxes?.[sectionId] || [];
      const exists = current.includes(option);
      const next = exists ? current.filter((x) => x !== option) : [...current, option];
      return {
        ...prev,
        checkboxes: { ...prev.checkboxes, [sectionId]: next },
      };
    });
  };

  const updateChecklistRow = (sectionId, rowIdx, patch) => {
    onChange((prev) => {
      const rows = [...(prev.checklists?.[sectionId] || [])];
      rows[rowIdx] = { ...rows[rowIdx], ...patch };
      return {
        ...prev,
        checklists: { ...prev.checklists, [sectionId]: rows },
      };
    });
  };

  const updateTableCell = (sectionId, rowIdx, col, value, hasMemberSig = false) => {
    const colKey = typeof col === 'string' ? col : col.key;
    const isStaffCol = typeof col === 'object' && col.type === 'staff';

    onChange((prev) => {
      const rows = [...(prev.tables?.[sectionId] || [])];
      const nextRow = { ...rows[rowIdx], [colKey]: value };
      if (hasMemberSig) {
        const matchedStaff = isStaffCol
          ? staffOptions.find((s) => s.name === value)
          : null;
        const currentMeta = nextRow._member_signature || createDefaultMemberSignature();
        nextRow._member_signature = {
          ...currentMeta,
          member_id: matchedStaff ? matchedStaff.id : currentMeta.member_id,
        };
      }
      rows[rowIdx] = nextRow;
      return {
        ...prev,
        tables: { ...prev.tables, [sectionId]: rows },
      };
    });
  };

  const addTableRow = (sectionId, columns, hasMemberSig = false) => {
    onChange((prev) => {
      const rows = [
        ...(prev.tables?.[sectionId] || []),
        createEmptyTableRow(columns, hasMemberSig),
      ];
      return {
        ...prev,
        tables: { ...prev.tables, [sectionId]: rows },
      };
    });
  };

  const removeTableRow = (sectionId, rowIdx) => {
    onChange((prev) => {
      const rows = (prev.tables?.[sectionId] || []).filter((_, i) => i !== rowIdx);
      return {
        ...prev,
        tables: { ...prev.tables, [sectionId]: rows },
      };
    });
  };

  const updateTextarea = (sectionId, value) => {
    onChange((prev) => ({
      ...prev,
      textareas: { ...prev.textareas, [sectionId]: value },
    }));
  };

  const updateSignature = (sigKey, value) => {
    onChange((prev) => ({
      ...prev,
      signatures: { ...prev.signatures, [sigKey]: value },
    }));
  };

  const updateSignatureMeta = (patch) => {
    onChange((prev) => ({
      ...prev,
      signatureMeta: { ...(prev.signatureMeta || {}), ...patch },
    }));
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col max-h-[calc(100vh-11rem)] overflow-hidden">
      {/* Shared Autocomplete Datalists */}
      <datalist id="form-engine-staff-list">
        {staffOptions.map((s) => (
          <option key={s.id} value={s.name}>
            {s.role}
          </option>
        ))}
      </datalist>
      <datalist id="form-engine-student-list">
        {studentOptions.map((st) => (
          <option key={st.id} value={st.name}>
            {st.classroom ? `الفصل: ${st.classroom}` : ''}
          </option>
        ))}
      </datalist>

      {/* Panel Header */}
      <div className="px-4 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold shrink-0">
            نموذج {schema.code}
          </span>
          {activeRecord ? (
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                activeRecord.status === 'issued'
                  ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                  : 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]'
              }`}
            >
              {activeRecord.status === 'issued' ? 'معتمد' : 'مسودة'}
            </span>
          ) : (
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">سجل جديد</span>
          )}
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF] hover:text-[#1B5E4B] dark:hover:text-[#7AC7AE] cursor-pointer"
          title="إعادة تعيين الحقول"
        >
          <span className="material-symbols-outlined text-[15px]">restart_alt</span>
          <span>تصفير</span>
        </button>
      </div>

      {/* Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {formError && (
          <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
            {formError}
          </div>
        )}

        {/* Collapsible Header Metadata */}
        <div className="border border-[#E2E6EC] dark:border-[#2B3036] rounded-md overflow-hidden">
          <button
            type="button"
            onClick={() => setHeaderExpanded((v) => !v)}
            className="w-full px-3 py-2 bg-[#F7F8FA] dark:bg-[#14171A] flex items-center justify-between text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#1B5E4B] dark:text-[#7AC7AE]">badge</span>
              <span>ترويسة النموذج (المدرسة / العام / التاريخ)</span>
            </span>
            <span className="material-symbols-outlined text-[16px] text-[#5A6577]">
              {headerExpanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {headerExpanded && (
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-[#E2E6EC] dark:border-[#2B3036]">
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  اسم المدرسة
                </label>
                <input
                  type="text"
                  value={formState.headerMeta.schoolName || ''}
                  onChange={(e) => updateHeader('schoolName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  إدارة التعليم
                </label>
                <input
                  type="text"
                  value={formState.headerMeta.regionName || ''}
                  onChange={(e) => updateHeader('regionName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  العام الدراسي
                </label>
                <input
                  type="text"
                  value={formState.headerMeta.academicYear || ''}
                  onChange={(e) => updateHeader('academicYear', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  الفصل الدراسي
                </label>
                <select
                  value={formState.headerMeta.semester || ''}
                  onChange={(e) => updateHeader('semester', e.target.value)}
                  className={inputClass}
                >
                  <option value="الفصل الدراسي الأول">الفصل الدراسي الأول</option>
                  <option value="الفصل الدراسي الثاني">الفصل الدراسي الثاني</option>
                  <option value="الفصل الدراسي الثالث">الفصل الدراسي الثالث</option>
                  <option value="العام الدراسي كاملاً">العام الدراسي كاملاً</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  التاريخ
                </label>
                <input
                  type="text"
                  value={formState.headerMeta.recordDate || ''}
                  onChange={(e) => updateHeader('recordDate', e.target.value)}
                  placeholder="مثال: 1448/02/15هـ"
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Sections */}
        {(schema.sections || []).map((sec) => (
          <div
            key={sec.id}
            className="border border-[#E2E6EC] dark:border-[#2B3036] rounded-md p-3 space-y-2.5"
          >
            {sec.title && (
              <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
                {sec.title}
              </div>
            )}

            {/* Fields */}
            {sec.type === 'fields' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(sec.fields || []).map((f) => {
                  const listId =
                    f.type === 'staff'
                      ? 'form-engine-staff-list'
                      : f.type === 'student'
                        ? 'form-engine-student-list'
                        : undefined;

                  return (
                    <div key={f.name} className={f.fullWidth ? 'sm:col-span-2' : ''}>
                      <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                        {f.label}
                      </label>
                      {f.type === 'select' ? (
                        <select
                          value={formState.fields?.[f.name] || ''}
                          onChange={(e) => updateField(f.name, e.target.value)}
                          className={inputClass}
                        >
                          <option value="">— اختر —</option>
                          {(f.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea
                          rows={f.rows || 2}
                          value={formState.fields?.[f.name] || ''}
                          onChange={(e) => updateField(f.name, e.target.value)}
                          placeholder={f.placeholder || ''}
                          className={inputClass}
                        />
                      ) : (
                        <input
                          type={f.type === 'number' ? 'number' : 'text'}
                          list={listId}
                          value={formState.fields?.[f.name] || ''}
                          onChange={(e) => updateField(f.name, e.target.value)}
                          placeholder={
                            f.placeholder ||
                            (f.type === 'staff'
                              ? 'اختر أو اكتب اسم المنسوب...'
                              : f.type === 'student'
                                ? 'اختر أو اكتب اسم الطالب...'
                                : '')
                          }
                          className={inputClass}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Checkboxes */}
            {sec.type === 'checkboxes' && (
              <div className="flex flex-wrap gap-2">
                {(sec.options || []).map((opt) => {
                  const checked = (formState.checkboxes?.[sec.id] || []).includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleCheckbox(sec.id, opt)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
                          : 'bg-[#F7F8FA] dark:bg-[#14171A] border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {checked ? 'check_box' : 'check_box_outline_blank'}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Checklist */}
            {sec.type === 'checklist' && (() => {
              const rows = formState.checklists?.[sec.id] || [];
              const ratingCols = (sec.columns || []).filter((c) => c.type === 'radio');
              const hasNotes = (sec.columns || []).some((c) => c.type === 'text');
              return (
                <div className="space-y-2">
                  {rows.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                    >
                      <div className="text-[11.5px] font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                        {rIdx + 1}. {row.label}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ratingCols.map((c) => {
                          const active = row.choice === c.key;
                          return (
                            <button
                              key={c.key}
                              type="button"
                              onClick={() =>
                                updateChecklistRow(sec.id, rIdx, {
                                  choice: active ? '' : c.key,
                                })
                              }
                              className={`px-2 py-1 rounded text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] border-[#1B5E4B] dark:border-[#2D8A6E] text-white'
                                  : 'bg-white dark:bg-[#1C2024] border-[#D4DAE2] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]'
                              }`}
                            >
                              {c.label}
                            </button>
                          );
                        })}
                        {hasNotes && (
                          <input
                            type="text"
                            value={row.notes || ''}
                            onChange={(e) => updateChecklistRow(sec.id, rIdx, { notes: e.target.value })}
                            placeholder="ملاحظة مختصرة..."
                            className="flex-1 min-w-[130px] px-2 py-1 rounded border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[11px] text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Dynamic Rows Table */}
            {sec.type === 'table' && (() => {
              const rows = formState.tables?.[sec.id] || [];
              const cols = sec.columns || [];
              const hasMemberSig = isMemberTableSection(sec);
              return (
                <div className="space-y-2">
                  {rows.map((row, rIdx) => {
                    const memberSig = row._member_signature;
                    return (
                      <div
                        key={rIdx}
                        className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                            صف #{rIdx + 1}
                          </span>
                          {rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeTableRow(sec.id, rIdx)}
                              className="text-[11px] text-[#B91C1C] dark:text-[#FCA5A5] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[14px]">delete</span>
                              <span>حذف</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cols.map((col) => {
                            const listId =
                              col.type === 'staff'
                                ? 'form-engine-staff-list'
                                : col.type === 'student'
                                  ? 'form-engine-student-list'
                                  : undefined;
                            return (
                              <div key={col.key}>
                                <label className="block text-[10.5px] font-semibold text-[#5A6577] dark:text-[#9AA3AF] mb-0.5">
                                  {col.label}
                                </label>
                                {col.type === 'select' ? (
                                  <select
                                    value={row[col.key] || ''}
                                    onChange={(e) =>
                                      updateTableCell(sec.id, rIdx, col, e.target.value, hasMemberSig)
                                    }
                                    className={inputClass}
                                  >
                                    <option value="">— اختر —</option>
                                    {(col.options || []).map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    type="text"
                                    list={listId}
                                    value={row[col.key] || ''}
                                    onChange={(e) =>
                                      updateTableCell(sec.id, rIdx, col, e.target.value, hasMemberSig)
                                    }
                                    placeholder={col.placeholder || ''}
                                    className={inputClass}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {hasMemberSig && (
                          <div className="pt-1.5 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-[10.5px]">
                            <span className="inline-flex items-center gap-1 text-[#5A6577] dark:text-[#9AA3AF] font-medium">
                              <span className="material-symbols-outlined text-[14px] text-[#1F3A5F] dark:text-[#93C5FD]">
                                draw
                              </span>
                              <span>حقل توقيع العضو:</span>
                            </span>
                            {memberSig?.status === 'signed' && memberSig?.signature_image ? (
                              <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold">
                                تم التوقيع
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] font-medium">
                                بانتظار توقيع العضو (جاهز للتطبيق)
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => addTableRow(sec.id, cols, hasMemberSig)}
                    className="w-full py-1.5 rounded-md border border-dashed border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    <span>إضافة صف جديد</span>
                  </button>
                </div>
              );
            })()}

            {/* Textarea */}
            {sec.type === 'textarea' && (
              <textarea
                rows={sec.rows || 3}
                value={formState.textareas?.[sec.id] || ''}
                onChange={(e) => updateTextarea(sec.id, e.target.value)}
                placeholder={sec.placeholder || 'اكتب الملاحظات أو التوصيات هنا...'}
                className={inputClass}
              />
            )}
          </div>
        ))}

        {/* Signatures & Auto Stamp Section */}
        <div className="border border-[#E2E6EC] dark:border-[#2B3036] rounded-md p-3 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            <span className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              الاعتماد والتوقيعات والختم
            </span>
            <Link
              href="/principal/settings"
              className="text-[10.5px] font-semibold text-[#1F3A5F] dark:text-[#93C5FD] hover:underline"
            >
              إعدادات التوقيع والختم
            </Link>
          </div>

          {schema.signatures?.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {schema.signatures.map((sig) => (
                <div key={sig.key}>
                  <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                    {sig.role}
                  </label>
                  <input
                    type="text"
                    list="form-engine-staff-list"
                    value={formState.signatures?.[sig.key] || ''}
                    onChange={(e) => updateSignature(sig.key, e.target.value)}
                    placeholder={
                      sig.nameField && formState.fields?.[sig.nameField]
                        ? formState.fields[sig.nameField]
                        : 'اكتب الاسم...'
                    }
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Auto-attach Signature & Stamp Controls */}
          <div className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2.5">
            {Array.isArray(branding?.school_options) && branding.school_options.length > 1 && (
              <SchoolStampSelector
                schoolOptions={branding.school_options}
                selectedKey={formState.signatureMeta?.selectedSchoolKey || 'primary'}
                label="المدرسة والختم:"
                onChange={(key, schoolOpt) => {
                  const nextStampDataUri = schoolOpt?.stamp_data_uri || null;
                  const nextStampUrl = schoolOpt?.stamp_url || null;
                  onChange((prev) => ({
                    ...prev,
                    headerMeta: {
                      ...(prev.headerMeta || {}),
                      schoolName: schoolOpt?.name || prev.headerMeta?.schoolName || '',
                    },
                    signatureMeta: {
                      ...(prev.signatureMeta || {}),
                      selectedSchoolKey: key,
                      stampDataUri: nextStampDataUri,
                      stampUrl: nextStampUrl,
                      includeStamp: Boolean(nextStampDataUri || nextStampUrl),
                    },
                  }));
                }}
              />
            )}

            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                <input
                  type="checkbox"
                  checked={Boolean(formState.signatureMeta?.includeIssuerSignature)}
                  onChange={(e) =>
                    updateSignatureMeta({ includeIssuerSignature: e.target.checked })
                  }
                  className="rounded border-[#CBD5E1] text-[#1B5E4B] focus:ring-[#1B5E4B]"
                />
                <span>إرفاق التوقيع تلقائياً</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                <input
                  type="checkbox"
                  checked={Boolean(formState.signatureMeta?.includeStamp)}
                  disabled={!branding?.has_stamp && !formState.signatureMeta?.stampDataUri}
                  onChange={(e) => updateSignatureMeta({ includeStamp: e.target.checked })}
                  className="rounded border-[#CBD5E1] text-[#1B5E4B] focus:ring-[#1B5E4B] disabled:opacity-40"
                />
                <span>إرفاق الختم الرسمي</span>
              </label>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setEditingSignature((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:border-[#1B5E4B] text-[11px] font-semibold text-[#1F3A5F] dark:text-[#93C5FD] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">draw</span>
                <span>{editingSignature ? 'إغلاق لوحة التوقيع' : 'تعديل التوقيع لهذه المسودة'}</span>
              </button>

              {!formState.signatureMeta?.useDefaultSignature && branding?.signature_data && (
                <button
                  type="button"
                  onClick={() =>
                    updateSignatureMeta({
                      useDefaultSignature: true,
                      issuerSignatureData: branding.signature_data,
                      includeIssuerSignature: true,
                    })
                  }
                  className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
                >
                  استعادة التوقيع الافتراضي
                </button>
              )}
            </div>

            {editingSignature && (
              <div className="pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <SignaturePad
                  compact
                  height={125}
                  saveLabel="تطبيق التوقيع على هذه المسودة"
                  onSave={(dataUrl) => {
                    updateSignatureMeta({
                      useDefaultSignature: false,
                      issuerSignatureData: dataUrl,
                      includeIssuerSignature: true,
                    });
                    setEditingSignature(false);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 py-3 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] space-y-2 shrink-0">
        {activeRecord?.status === 'returned' && activeRecord?.review_notes && (
          <div className="rounded-md bg-[#FEF3C7] dark:bg-[#3B2F13] border border-[#F59E0B]/40 px-3 py-2 text-[11px] text-[#92400E] dark:text-[#FCD34D]">
            <div className="font-bold mb-0.5">ملاحظة المدير لإعادة التعديل:</div>
            <div>{activeRecord.review_notes}</div>
          </div>
        )}

        {isReadOnly && (
          <div className="rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#1B5E4B]/30 px-3 py-2 text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">
            هذا النموذج معتمد نهائياً من مدير المدرسة ولا يمكن تعديله؛ يمكنك طباعته أو تصديره بصيغة Word.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={saving || isReadOnly}
            onClick={() => onSave('draft')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>{saving && savingMode === 'draft' ? 'جاري الحفظ...' : 'حفظ كمسودة'}</span>
          </button>

          <button
            type="button"
            disabled={saving || isReadOnly}
            onClick={() => onSave(submitStatus)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] dark:hover:bg-[#24735B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">{submitIcon}</span>
            <span>{saving && savingMode === submitStatus ? submitLoadingLabel : submitLabel}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1F3A5F] text-[#1F3A5F] dark:border-[#60A5FA] dark:text-[#93C5FD] hover:bg-[#EEF2F7] dark:hover:bg-[#1E293B] text-xs font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">print</span>
            <span>طباعة / PDF</span>
          </button>

          <button
            type="button"
            onClick={onDownloadWord}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">description</span>
            <span>تحميل Word</span>
          </button>
        </div>
      </div>
    </div>
  );
}
