import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  findExplicitSignatureColumnKey,
  isMemberTableSection,
  resolveIssuerSignatureKey,
} from './formHelpers';

export default function DynamicFormPreview({ schema, formState, approvalMeta = null }) {
  const { props } = usePage();
  const defaultGender = props?.auth?.user?.school?.sector === 'girls' ? 'female' : 'male';
  const [principalGender, setPrincipalGender] = useState(defaultGender);
  const [zoom, setZoom] = useState(0.74);

  const formatLeaderRole = (roleText) => {
    const raw = String(roleText || '');
    if (principalGender === 'female') {
      return raw
        .replace(/مدير المدرسة/g, 'مديرة المدرسة')
        .replace(/وكيل المدرسة/g, 'وكيلة المدرسة')
        .replace(/الوكيل/g, 'الوكيلة');
    }
    return raw
      .replace(/مديرة المدرسة/g, 'مدير المدرسة')
      .replace(/وكيلة المدرسة/g, 'وكيل المدرسة');
  };

  if (!schema || !formState) return null;

  const {
    headerMeta,
    fields,
    checkboxes,
    checklists,
    tables,
    textareas,
    signatures,
    signatureMeta,
  } = formState;

  const issuerSigKey = resolveIssuerSignatureKey(schema);
  const issuerSigSrc =
    signatureMeta?.includeIssuerSignature && signatureMeta?.issuerSignatureData
      ? signatureMeta.issuerSignatureData
      : null;

  const isDualApproval = Boolean(
    approvalMeta &&
      (approvalMeta.submitterSignature ||
        approvalMeta.approverSignature ||
        approvalMeta.submitterName)
  );

  const stampSrc =
    approvalMeta?.status === 'issued' && approvalMeta?.stampDataUri
      ? approvalMeta.stampDataUri
      : signatureMeta?.includeStamp && (signatureMeta?.stampDataUri || signatureMeta?.stampUrl)
        ? signatureMeta.stampDataUri || signatureMeta.stampUrl
        : null;

  const isVpSlot = (sig) =>
    sig.key === 'vp_sig' ||
    sig.key === 'counselor_sig' ||
    sig.key === 'admin_sig' ||
    String(sig.role || '').includes('وكيل') ||
    String(sig.role || '').includes('الوكيل') ||
    String(sig.role || '').includes('الموجّه') ||
    String(sig.role || '').includes('الموجه') ||
    String(sig.role || '').includes('المرشد') ||
    String(sig.role || '').includes('المساعد الإداري');

  const isPrincipalSlot = (sig) =>
    Boolean(sig.defaultToPrincipal) ||
    sig.key === 'principal_sig' ||
    String(sig.role || '').includes('مدير المدرسة');

  const hasExplicitVpSlot = (schema.signatures || []).some(isVpSlot);

  return (
    <div className="bg-[#EEF0F3] dark:bg-[#101316] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col h-full overflow-hidden">
      {/* Preview Toolbar */}
      <div className="no-print px-4 py-2.5 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
          <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">preview</span>
          <span>معاينة النموذج الرسمي (A4)</span>
          <span className="px-1.5 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[10px] font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
            نموذج {schema.code}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-[#D4DAE2] dark:border-[#323840] overflow-hidden text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setPrincipalGender('male')}
              className={`px-2 py-1 cursor-pointer ${principalGender === 'male' ? 'bg-[#1B5E4B] text-white' : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1]'}`}
            >
              مدير المدرسة
            </button>
            <button
              type="button"
              onClick={() => setPrincipalGender('female')}
              className={`px-2 py-1 cursor-pointer ${principalGender === 'female' ? 'bg-[#1B5E4B] text-white' : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1]'}`}
            >
              مديرة المدرسة
            </button>
          </div>
          <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.08).toFixed(2)))}
            className="w-7 h-7 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
            title="تصغير"
          >
            <span className="material-symbols-outlined text-[16px]">remove</span>
          </button>
          <span className="text-[11px] font-mono font-semibold text-[#4A5568] dark:text-[#CBD5E1] w-11 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.05, +(z + 0.08).toFixed(2)))}
            className="w-7 h-7 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
            title="تكبير"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>
          </div>
        </div>
      </div>

      {/* Scrollable A4 Container */}
      <div className="flex-1 overflow-auto p-5">
        <div
          className="assignment-print-area flex flex-col items-center"
          style={{ zoom }}
        >
          <div className="assignment-a4-page w-[210mm] min-h-[297mm] bg-white text-[#111827] shadow-md flex flex-col justify-between px-[13mm] py-[11mm] relative">
            {/* Top Content */}
            <div className="space-y-3">
              {/* Official Ministry Header */}
              <div className="flex items-start justify-between gap-4 border-b-2 border-[#1F3A5F] pb-2.5">
                <div className="text-[11px] font-bold text-[#1F3A5F] leading-5">
                  <div>المملكة العربية السعودية</div>
                  <div>وزارة التعليم</div>
                  <div className="text-[#334155] font-semibold">
                    {headerMeta.regionName || 'إدارة التعليم بالمنطقة'}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <img
                    src="/images/moe-logo.jpeg"
                    alt="وزارة التعليم"
                    className="h-12 w-auto object-contain"
                  />
                </div>

                <div className="text-[10.5px] text-[#334155] leading-5 text-left min-w-[175px]">
                  <div className="flex items-center justify-end gap-1.5 mb-0.5">
                    {schema.isConfidential && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[9.5px] font-bold">
                        سري ومقيد
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-[#EEF2F7] text-[#1F3A5F] text-[10px] font-extrabold">
                      نموذج ({schema.code})
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-[#1F3A5F]">المدرسة: </span>
                    {headerMeta.schoolName || '.........................'}
                  </div>
                  <div>
                    <span className="font-bold text-[#1F3A5F]">العام / الفصل: </span>
                    {headerMeta.academicYear} — {headerMeta.semester}
                  </div>
                  <div>
                    <span className="font-bold text-[#1F3A5F]">التاريخ: </span>
                    {headerMeta.recordDate || '.... / .... / ....'}
                  </div>
                </div>
              </div>

              {/* Navy Title Banner (#1F3A5F — matching PDF design) */}
              <div className="bg-[#1F3A5F] text-white rounded-md px-4 py-2.5 text-center">
                <h1 className="text-[15.5px] font-extrabold tracking-wide leading-6">
                  {schema.title}
                </h1>
                {schema.subtitle && (
                  <p className="text-[10.5px] text-[#DCE6F2] font-medium mt-0.5">
                    {schema.subtitle}
                  </p>
                )}
              </div>

              {/* Dynamic Sections */}
              <div className="space-y-3 pt-1">
                {(schema.sections || []).map((sec) => (
                  <div key={sec.id} className="space-y-1.5">
                    {sec.title && (
                      <div className="bg-[#EEF2F7] border-r-4 border-[#1F3A5F] px-2.5 py-1 text-[11.5px] font-extrabold text-[#1F3A5F]">
                        {sec.title}
                      </div>
                    )}

                    {/* Fields Grid */}
                    {sec.type === 'fields' && (() => {
                      const cols = sec.columns || 2;
                      const fieldList = sec.fields || [];
                      const rows = [];
                      for (let i = 0; i < fieldList.length; i += cols) {
                        rows.push(fieldList.slice(i, i + cols));
                      }
                      return (
                        <table className="w-full border-collapse border border-[#94A3B8] text-[11px]">
                          <tbody>
                            {rows.map((chunk, rIdx) => (
                              <tr key={rIdx}>
                                {chunk.map((f) => (
                                  <td
                                    key={f.name}
                                    colSpan={chunk.length < cols && chunk.length === 1 ? cols * 2 : 1}
                                    className="border border-[#94A3B8] p-0"
                                  >
                                    <div className="flex h-full">
                                      <div className="bg-[#F8FAFC] text-[#1F3A5F] font-bold px-2 py-1.5 border-l border-[#CBD5E1] w-[42%] shrink-0">
                                        {f.label}
                                      </div>
                                      <div className="px-2 py-1.5 font-medium text-[#111827] flex-1 break-words">
                                        {fields?.[f.name] || '\u00A0'}
                                      </div>
                                    </div>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      );
                    })()}

                    {/* Checkboxes */}
                    {sec.type === 'checkboxes' && (
                      <div className="border border-[#94A3B8] rounded-sm px-3 py-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px]">
                        {(sec.options || []).map((opt) => {
                          const checked = (checkboxes?.[sec.id] || []).includes(opt);
                          return (
                            <span key={opt} className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                              <span className="text-[13px] leading-none text-[#1F3A5F]">
                                {checked ? '☑' : '☐'}
                              </span>
                              <span>{opt}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Checklist Table */}
                    {sec.type === 'checklist' && (() => {
                      const rows = checklists?.[sec.id] || [];
                      const ratingCols = (sec.columns || []).filter((c) => c.type === 'radio');
                      const hasNotes = (sec.columns || []).some((c) => c.type === 'text');
                      return (
                        <table className="w-full border-collapse border border-[#94A3B8] text-[10.5px]">
                          <thead>
                            <tr className="bg-[#1F3A5F] text-white font-bold">
                              <th className="border border-[#1F3A5F] py-1.5 px-1.5 w-[28px] text-center">م</th>
                              <th className="border border-[#1F3A5F] py-1.5 px-2 text-right">البند / المعيار</th>
                              {ratingCols.map((c) => (
                                <th key={c.key} className="border border-[#1F3A5F] py-1.5 px-1.5 w-[64px] text-center">
                                  {c.label}
                                </th>
                              ))}
                              {hasNotes && (
                                <th className="border border-[#1F3A5F] py-1.5 px-2 w-[23%] text-right">ملاحظات</th>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row, idx) => (
                              <tr key={idx} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                                <td className="border border-[#94A3B8] py-1.5 px-1 text-center font-bold text-[#1F3A5F]">
                                  {idx + 1}
                                </td>
                                <td className="border border-[#94A3B8] py-1.5 px-2 font-medium text-[#111827]">
                                  {row.label}
                                </td>
                                {ratingCols.map((c) => (
                                  <td
                                    key={c.key}
                                    className="border border-[#94A3B8] py-1 px-1 text-center text-[13px] text-[#1F3A5F]"
                                  >
                                    {row.choice === c.key ? '☑' : '☐'}
                                  </td>
                                ))}
                                {hasNotes && (
                                  <td className="border border-[#94A3B8] py-1.5 px-2 text-[#334155]">
                                    {row.notes || '\u00A0'}
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      );
                    })()}

                    {/* Dynamic Rows Table */}
                    {sec.type === 'table' && (() => {
                      const rows = tables?.[sec.id] || [];
                      const cols = sec.columns || [];
                      const hasMemberSig = isMemberTableSection(sec);
                      const explicitSigKey = hasMemberSig ? findExplicitSignatureColumnKey(sec) : null;
                      const appendMemberSigCol = hasMemberSig && !explicitSigKey;

                      return (
                        <table className="w-full border-collapse border border-[#94A3B8] text-[10.5px]">
                          <thead>
                            <tr className="bg-[#1F3A5F] text-white font-bold">
                              <th className="border border-[#1F3A5F] py-1.5 px-1.5 w-[26px] text-center">م</th>
                              {cols.map((col) => (
                                <th
                                  key={col.key}
                                  style={col.width ? { width: col.width } : undefined}
                                  className="border border-[#1F3A5F] py-1.5 px-2 text-center"
                                >
                                  {col.label}
                                </th>
                              ))}
                              {appendMemberSigCol && (
                                <th className="border border-[#1F3A5F] py-1.5 px-2 w-[92px] text-center">
                                  التوقيع
                                </th>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row, idx) => {
                              const memberSigImg = row._member_signature?.signature_image || null;
                              return (
                                <tr key={idx} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                                  <td className="border border-[#94A3B8] py-1.5 px-1 text-center font-bold text-[#1F3A5F]">
                                    {idx + 1}
                                  </td>
                                  {cols.map((col) => {
                                    if (explicitSigKey && col.key === explicitSigKey) {
                                      return (
                                        <td
                                          key={col.key}
                                          className="border border-[#94A3B8] py-1 px-2 text-center align-middle"
                                        >
                                          {memberSigImg ? (
                                            <img
                                              src={memberSigImg}
                                              alt="توقيع العضو"
                                              className="max-h-7 max-w-[80px] mx-auto object-contain"
                                            />
                                          ) : (
                                            <span className="text-[10px] text-[#64748B]">
                                              {row[col.key] || '..............'}
                                            </span>
                                          )}
                                        </td>
                                      );
                                    }
                                    return (
                                      <td
                                        key={col.key}
                                        className="border border-[#94A3B8] py-1.5 px-2 text-[#111827] align-top"
                                      >
                                        {row[col.key] || '\u00A0'}
                                      </td>
                                    );
                                  })}
                                  {appendMemberSigCol && (
                                    <td className="border border-[#94A3B8] py-1 px-2 text-center align-middle">
                                      {memberSigImg ? (
                                        <img
                                          src={memberSigImg}
                                          alt="توقيع العضو"
                                          className="max-h-7 max-w-[80px] mx-auto object-contain"
                                        />
                                      ) : (
                                        <span className="text-[10px] text-[#94A3B8]">..............</span>
                                      )}
                                    </td>
                                  )}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      );
                    })()}

                    {/* Textarea / Notes Box */}
                    {sec.type === 'textarea' && (
                      <div className="border border-[#94A3B8] rounded-sm px-3 py-2 min-h-[54px] text-[11px] leading-6 text-[#111827] whitespace-pre-wrap">
                        {textareas?.[sec.id] || '\u00A0'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Signatures & Seal Footer */}
            {(schema.signatures?.length > 0 || schema.showSeal || stampSrc || isDualApproval) && (
              <div className="mt-6 pt-3 border-t border-[#CBD5E1]">
                <div className="flex items-center justify-between gap-4">
                  <div
                    className="grid gap-3 flex-1"
                    style={{
                      gridTemplateColumns: `repeat(${Math.max(
                        1,
                        (schema.signatures?.length || 0) + (isDualApproval && !hasExplicitVpSlot ? 1 : 0)
                      )}, minmax(0, 1fr))`,
                    }}
                  >
                    {isDualApproval && !hasExplicitVpSlot && (
                      <div className="text-center space-y-1">
                        <div className="text-[11px] font-extrabold text-[#1F3A5F]">{formatLeaderRole('وكيل المدرسة المختص')}</div>
                        <div className="text-[11px] font-semibold text-[#111827]">
                          {approvalMeta.submitterName || '............................'}
                        </div>
                        <div className="min-h-[38px] flex items-center justify-center pt-1">
                          {approvalMeta.submitterSignature ? (
                            <img
                              src={approvalMeta.submitterSignature}
                              alt="توقيع وكيل المدرسة"
                              className="max-h-10 max-w-[130px] object-contain mx-auto"
                            />
                          ) : (
                            <span className="text-[10px] text-[#64748B]">التوقيع: ......................</span>
                          )}
                        </div>
                      </div>
                    )}

                    {(schema.signatures || []).map((sig) => {
                      const vpSlot = isDualApproval && isVpSlot(sig);
                      const principalSlot = isDualApproval && isPrincipalSlot(sig);

                      const resolvedName =
                        (vpSlot && approvalMeta?.submitterName) ||
                        (principalSlot && approvalMeta?.approverName) ||
                        signatures?.[sig.key] ||
                        (sig.nameField ? fields?.[sig.nameField] : '') ||
                        '............................';

                      let resolvedSigImg = null;
                      if (vpSlot && approvalMeta?.submitterSignature) {
                        resolvedSigImg = approvalMeta.submitterSignature;
                      } else if (principalSlot && approvalMeta?.status === 'issued' && approvalMeta?.approverSignature) {
                        resolvedSigImg = approvalMeta.approverSignature;
                      } else if (!isDualApproval && sig.key === issuerSigKey && issuerSigSrc) {
                        resolvedSigImg = issuerSigSrc;
                      }

                      return (
                        <div key={sig.key} className="text-center space-y-1">
                          <div className="text-[11px] font-extrabold text-[#1F3A5F]">{formatLeaderRole(sig.role)}</div>
                          <div className="text-[11px] font-semibold text-[#111827]">{resolvedName}</div>
                          <div className="min-h-[38px] flex items-center justify-center pt-1">
                            {resolvedSigImg ? (
                              <img
                                src={resolvedSigImg}
                                alt={`توقيع ${sig.role}`}
                                className="max-h-10 max-w-[130px] object-contain mx-auto"
                              />
                            ) : (
                              <span className="text-[10px] text-[#64748B]">
                                التوقيع: ......................
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(schema.showSeal || stampSrc) && (
                    <div className="w-[84px] h-[84px] flex items-center justify-center shrink-0">
                      {stampSrc ? (
                        <img
                          src={stampSrc}
                          alt="الختم الرسمي"
                          className="max-w-[82px] max-h-[82px] object-contain opacity-90"
                        />
                      ) : (
                        <div className="w-[74px] h-[74px] rounded-full border border-dashed border-[#94A3B8] flex items-center justify-center text-center text-[9.5px] font-semibold text-[#64748B]">
                          الختم
                          <br />
                          الرسمي
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
