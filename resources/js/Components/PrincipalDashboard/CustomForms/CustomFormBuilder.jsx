import { useMemo } from 'react';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import DynamicFormPreview from '../FormEngine/DynamicFormPreview';
import { buildInitialFormState } from '../FormEngine/formHelpers';
import { CUSTOM_FIELD_TYPES, CUSTOM_FORM_DEPARTMENTS } from './customFormsConstants';

const inputClass =
  'w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function CustomFormBuilder({
  draft,
  setDraft,
  saving,
  errorMsg,
  user,
  branding,
  onSave,
  onCancel,
}) {
  const selectedDeptObj = useMemo(
    () => CUSTOM_FORM_DEPARTMENTS.find((d) => d.value === draft.department) || CUSTOM_FORM_DEPARTMENTS[0],
    [draft.department]
  );

  const previewSchema = useMemo(
    () => ({
      key: draft.id ? `custom_${draft.id}` : 'custom_preview',
      code: draft.id ? `مخصص-${draft.id}` : 'مخصص',
      title: draft.title || 'عنوان المسودة المخصصة',
      subtitle: draft.subtitle || '',
      isConfidential: draft.is_confidential,
      showSeal: draft.show_seal,
      sections: draft.sections,
      signatures: draft.signatures,
    }),
    [draft]
  );

  const previewFormState = useMemo(() => {
    const base = buildInitialFormState(previewSchema, user, branding);
    return {
      ...base,
      signatureMeta: {
        ...base.signatureMeta,
        includeStamp: Boolean(
          draft.show_seal && (base.signatureMeta?.stampDataUri || base.signatureMeta?.stampUrl)
        ),
      },
    };
  }, [previewSchema, user, branding, draft.show_seal]);

  const addSection = (type) => {
    const uid = `sec_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    let newSec;
    if (type === 'fields') {
      newSec = {
        id: uid,
        type: 'fields',
        title: 'بيانات إضافية',
        columns: 2,
        fields: [{ name: `f_${Date.now()}`, label: 'حقل جديد', type: 'text' }],
      };
    } else if (type === 'table') {
      newSec = {
        id: uid,
        type: 'table',
        title: 'جدول الأعضاء / البنود',
        enableMemberSignatures: true,
        defaultRows: 3,
        columns: [
          { key: 'name', label: 'الاسم', type: 'staff' },
          { key: 'details', label: 'البيان', type: 'text' },
        ],
      };
    } else if (type === 'checkboxes') {
      newSec = {
        id: uid,
        type: 'checkboxes',
        title: 'خيارات متعددة',
        options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث'],
      };
    } else {
      newSec = {
        id: uid,
        type: 'textarea',
        title: 'ملاحظات وتوصيات',
        rows: 3,
      };
    }
    setDraft((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
  };

  const updateSection = (idx, patch) => {
    setDraft((prev) => {
      const next = [...prev.sections];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, sections: next };
    });
  };

  const moveSection = (idx, dir) => {
    setDraft((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  const removeSection = (idx) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Builder Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
          >
            <ArrowRightIcon className="w-4 h-4" />
            <span>العودة</span>
          </button>
          <div>
            <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              {draft.id ? 'تعديل مسودة مخصصة' : 'إنشاء مسودة مخصصة جديدة'}
            </h1>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              صمّم الحقول والجداول وشاهد معاينة ورقة A4 مباشرة قبل الحفظ
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          <CheckIcon className="w-4 h-4" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ المسودة المخصصة'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Builder Form Column */}
        <div className="xl:col-span-5 space-y-4 max-h-[calc(100vh-11rem)] overflow-y-auto pl-1">
          {errorMsg && (
            <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
              {errorMsg}
            </div>
          )}

          {/* Basic Info */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-3">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
              1. البيانات الأساسية للمسودة
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  عنوان المسودة *
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="مثال: محضر تسليم أجهزة الحاسب الآلي"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                  وصف مختصر (اختياري)
                </label>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => setDraft((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="يظهر أسفل العنوان الرئيسي في الورقة"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                    القسم الرئيسي
                  </label>
                  <select
                    value={draft.department}
                    onChange={(e) => {
                      const dept = CUSTOM_FORM_DEPARTMENTS.find((d) => d.value === e.target.value);
                      setDraft((p) => ({
                        ...p,
                        department: e.target.value,
                        section: dept?.sections?.[0]?.value || 'custom',
                      }));
                    }}
                    className={inputClass}
                  >
                    {CUSTOM_FORM_DEPARTMENTS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                    التصنيف الفرعي (مكان الظهور)
                  </label>
                  <select
                    value={draft.section}
                    onChange={(e) => setDraft((p) => ({ ...p, section: e.target.value }))}
                    className={inputClass}
                  >
                    {selectedDeptObj.sections.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={draft.show_seal}
                    onChange={(e) => setDraft((p) => ({ ...p, show_seal: e.target.checked }))}
                    className="rounded border-[#CBD5E1] text-[#1B5E4B]"
                  />
                  <span>إظهار الختم الرسمي</span>
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={draft.is_confidential}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, is_confidential: e.target.checked }))
                    }
                    className="rounded border-[#CBD5E1] text-[#B91C1C]"
                  />
                  <span>وسم «سري ومقيد»</span>
                </label>
              </div>
            </div>
          </div>

          {/* Sections Builder */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-3">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
              2. أقسام وحقول المسودة ({draft.sections.length})
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => addSection('fields')}
                className="px-2.5 py-1.5 rounded-md border border-dashed border-[#1B5E4B] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] cursor-pointer"
              >
                + مجموعة حقول
              </button>
              <button
                type="button"
                onClick={() => addSection('table')}
                className="px-2.5 py-1.5 rounded-md border border-dashed border-[#1F3A5F] text-[#1F3A5F] dark:text-[#93C5FD] text-[11px] font-semibold hover:bg-[#EEF2F7] dark:hover:bg-[#1E293B] cursor-pointer"
              >
                + جدول أعضاء / بنود
              </button>
              <button
                type="button"
                onClick={() => addSection('checkboxes')}
                className="px-2.5 py-1.5 rounded-md border border-dashed border-[#64748B] text-[#475569] dark:text-[#CBD5E1] text-[11px] font-semibold hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer"
              >
                + خيارات متعددة
              </button>
              <button
                type="button"
                onClick={() => addSection('textarea')}
                className="px-2.5 py-1.5 rounded-md border border-dashed border-[#64748B] text-[#475569] dark:text-[#CBD5E1] text-[11px] font-semibold hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer"
              >
                + مربع ملاحظات
              </button>
            </div>

            <div className="space-y-3">
              {draft.sections.map((sec, sIdx) => (
                <div
                  key={sec.id}
                  className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD] text-[10px] font-bold">
                      {sec.type === 'fields'
                        ? 'مجموعة حقول'
                        : sec.type === 'table'
                          ? 'جدول'
                          : sec.type === 'checkboxes'
                            ? 'خيارات متعددة'
                            : 'مربع نص'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(sIdx, -1)}
                        disabled={sIdx === 0}
                        className="p-1 text-[#5A6577] disabled:opacity-30 cursor-pointer"
                        title="تحريك لأعلى"
                      >
                        <ArrowUpIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(sIdx, 1)}
                        disabled={sIdx === draft.sections.length - 1}
                        className="p-1 text-[#5A6577] disabled:opacity-30 cursor-pointer"
                        title="تحريك لأسفل"
                      >
                        <ArrowDownIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(sIdx)}
                        className="p-1 text-[#B91C1C] cursor-pointer"
                        title="حذف القسم"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={sec.title || ''}
                    onChange={(e) => updateSection(sIdx, { title: e.target.value })}
                    placeholder="عنوان القسم..."
                    className={inputClass}
                  />

                  {sec.type === 'fields' && (
                    <div className="space-y-2">
                      {(sec.fields || []).map((f, fIdx) => (
                        <div
                          key={f.name}
                          className="p-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] space-y-1.5"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={f.label}
                              onChange={(e) => {
                                const nextFields = [...sec.fields];
                                nextFields[fIdx] = { ...f, label: e.target.value };
                                updateSection(sIdx, { fields: nextFields });
                              }}
                              placeholder="اسم الحقل"
                              className="flex-1 min-w-0 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(sIdx, {
                                  fields: sec.fields.filter((_, i) => i !== fIdx),
                                })
                              }
                              className="shrink-0 p-1 rounded hover:bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                            >
                              <XMarkIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10.5px] font-semibold text-[#5A6577] shrink-0">
                              نوع الحقل:
                            </span>
                            <select
                              value={f.type}
                              onChange={(e) => {
                                const nextFields = [...sec.fields];
                                nextFields[fIdx] = { ...f, type: e.target.value };
                                updateSection(sIdx, { fields: nextFields });
                              }}
                              className="flex-1 min-w-0 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                            >
                              {CUSTOM_FIELD_TYPES.map((ft) => (
                                <option key={ft.value} value={ft.value}>
                                  {ft.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sIdx, {
                            fields: [
                              ...(sec.fields || []),
                              { name: `f_${Date.now()}`, label: 'حقل جديد', type: 'text' },
                            ],
                          })
                        }
                        className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
                      >
                        + إضافة حقل
                      </button>
                    </div>
                  )}

                  {sec.type === 'table' && (
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1F3A5F] dark:text-[#93C5FD] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(sec.enableMemberSignatures)}
                          onChange={(e) =>
                            updateSection(sIdx, { enableMemberSignatures: e.target.checked })
                          }
                          className="rounded border-[#CBD5E1] text-[#1B5E4B]"
                        />
                        <span>إرفاق عمود توقيع بجانب كل عضو (جاهز للتطبيق المستقبلي)</span>
                      </label>

                      {(sec.columns || []).map((col, cIdx) => (
                        <div
                          key={col.key}
                          className="p-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] space-y-1.5"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={col.label}
                              onChange={(e) => {
                                const nextCols = [...sec.columns];
                                nextCols[cIdx] = { ...col, label: e.target.value };
                                updateSection(sIdx, { columns: nextCols });
                              }}
                              placeholder="عنوان العمود"
                              className="flex-1 min-w-0 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(sIdx, {
                                  columns: sec.columns.filter((_, i) => i !== cIdx),
                                })
                              }
                              className="shrink-0 p-1 rounded hover:bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                            >
                              <XMarkIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10.5px] font-semibold text-[#5A6577] shrink-0">
                              نوع العمود:
                            </span>
                            <select
                              value={col.type || 'text'}
                              onChange={(e) => {
                                const nextCols = [...sec.columns];
                                nextCols[cIdx] = { ...col, type: e.target.value };
                                updateSection(sIdx, { columns: nextCols });
                              }}
                              className="flex-1 min-w-0 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                            >
                              <option value="text">نص</option>
                              <option value="staff">منسوب / معلم</option>
                              <option value="student">طالب</option>
                            </select>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sIdx, {
                            columns: [
                              ...(sec.columns || []),
                              { key: `col_${Date.now()}`, label: 'عمود جديد', type: 'text' },
                            ],
                          })
                        }
                        className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
                      >
                        + إضافة عمود
                      </button>
                    </div>
                  )}

                  {sec.type === 'checkboxes' && (
                    <div>
                      <label className="block text-[10.5px] text-[#5A6577] mb-1">
                        الخيارات (كل خيار في سطر مستقل)
                      </label>
                      <textarea
                        rows={3}
                        value={(sec.options || []).join('\n')}
                        onChange={(e) =>
                          updateSection(sIdx, {
                            options: e.target.value
                              .split('\n')
                              .map((x) => x.trim())
                              .filter(Boolean),
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Signatures Builder */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
              3. توقيعات الاعتماد أسفل الورقة
            </div>
            {draft.signatures.map((sig, idx) => (
              <div key={sig.key} className="flex items-center gap-2">
                <input
                  type="text"
                  value={sig.role}
                  onChange={(e) => {
                    const next = [...draft.signatures];
                    next[idx] = { ...sig, role: e.target.value };
                    setDraft((p) => ({ ...p, signatures: next }));
                  }}
                  placeholder="المسمى الوظيفي"
                  className={inputClass}
                />
                <label className="inline-flex items-center gap-1 text-[10.5px] whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(sig.defaultToPrincipal)}
                    onChange={(e) => {
                      const next = [...draft.signatures];
                      next[idx] = { ...sig, defaultToPrincipal: e.target.checked };
                      setDraft((p) => ({ ...p, signatures: next }));
                    }}
                    className="rounded border-[#CBD5E1] text-[#1B5E4B]"
                  />
                  <span>المدير</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      signatures: p.signatures.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-[#B91C1C] cursor-pointer"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({
                  ...p,
                  signatures: [
                    ...p.signatures,
                    { key: `sig_${Date.now()}`, role: 'مسؤول الاعتماد', defaultToPrincipal: false },
                  ],
                }))
              }
              className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
            >
              + إضافة خانة توقيع
            </button>
          </div>
        </div>

        {/* Live A4 Preview */}
        <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
          <DynamicFormPreview schema={previewSchema} formState={previewFormState} />
        </div>
      </div>
    </div>
  );
}
