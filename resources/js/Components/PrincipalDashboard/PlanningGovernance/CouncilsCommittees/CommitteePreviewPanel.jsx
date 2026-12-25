import { useState } from 'react';
import { useSchoolStampSelector } from '../../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../../Common/SchoolStampSelector';

function OfficialPageFrame({ form, children }) {
  return (
    <div className="assignment-a4-page w-[210mm] min-h-[297mm] bg-white text-[#111827] shadow-md flex flex-col justify-between overflow-hidden relative">
      {/* Top Official Ministry Teal Banner */}
      <div>
        <div
          className="h-2.5 w-full"
          style={{ background: 'linear-gradient(to left, #2E9E76, #14636E, #0C3D4A)' }}
        />
        <div className="bg-[#0C3D4A] text-white px-8 py-3.5 rounded-b-[26px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-md px-2 py-1 flex items-center justify-center">
              <img src="/images/moe-logo.jpeg" alt="وزارة التعليم" className="h-9 w-auto object-contain" />
            </div>
            <div className="border-r border-white/30 pr-3 text-[12px] font-bold">
              الإدارة العامة للتعليم {form.regionName || 'بالمنطقة ..............'}
            </div>
          </div>
        </div>

        {/* Centered School Name Pill */}
        <div className="flex justify-center -mt-3">
          <div className="bg-[#0C3D4A] border-2 border-white text-white px-8 py-1 rounded-lg text-[12px] font-bold shadow-sm min-w-[260px] text-center">
            مدرسة {form.schoolName || '...................................................'}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-[16mm] py-6">{children}</div>

      {/* Bottom Official Double Teal Curved Border */}
      <div className="px-4 pb-3 pt-2">
        <div className="border-t border-[#14636E]/60 rounded-tl-2xl h-2.5 w-[90%] mr-0 ml-auto" />
        <div className="border-t border-[#0C3D4A] rounded-tl-2xl h-2 w-[96%] mr-0 ml-auto -mt-1.5" />
      </div>
    </div>
  );
}

export default function CommitteePreviewPanel({ template, form }) {
  const [zoom, setZoom] = useState(0.72);
  const {
    schoolOptions,
    selectedKey,
    setSelectedKey,
    activeSchoolName,
    activeStampSrc: stampSrc,
    signatureSrc,
  } = useSchoolStampSelector(form.schoolName);
  const effectiveForm = schoolOptions.length > 1 ? { ...form, schoolName: activeSchoolName } : form;
  const cleanDuties = (form.duties || []).map((d) => d.trim()).filter(Boolean);
  const pagesCount = cleanDuties.length > 0 ? 3 : 2;

  return (
    <div className="bg-[#EEF0F3] dark:bg-[#101316] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col h-full overflow-hidden">
      {/* Preview Toolbar */}
      <div className="no-print px-4 py-2.5 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
          <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">preview</span>
          <span>معاينة سجل اللجنة (A4)</span>
          <span className="text-[11px] font-normal text-[#5A6577] dark:text-[#9AA3AF]">— {pagesCount} صفحات</span>
        </div>

        <SchoolStampSelector
          compact
          schoolOptions={schoolOptions}
          selectedKey={selectedKey}
          onChange={(key) => setSelectedKey(key)}
        />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.08).toFixed(2)))}
            className="w-7 h-7 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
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
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>
        </div>
      </div>

      {/* Scrollable A4 Pages */}
      <div className="flex-1 overflow-auto p-5">
        <div
          className="assignment-print-area flex flex-col items-center gap-6"
          style={{ zoom }}
        >
          {/* PAGE 1: Official Cover */}
          <OfficialPageFrame form={effectiveForm}>
            <div className="h-full flex flex-col items-center justify-between py-14 text-center">
              <div className="space-y-3">
                <h1 className="text-[36px] font-extrabold text-[#9A7B1C] drop-shadow-sm">
                  سجل لجان المدرسة
                </h1>
                <p className="text-[20px] font-bold text-[#1D6FA5]">{template.title}</p>
                {form.academicYear && (
                  <p className="text-[14px] font-semibold text-[#4B5563]">
                    للعام الدراسي {form.academicYear}
                  </p>
                )}
              </div>

              {/* Clean Academic Meeting Emblem */}
              <div className="w-44 h-44 rounded-full bg-[#F7F9FA] border-2 border-[#E2E6EC] flex flex-col items-center justify-center gap-2 text-[#0C3D4A]">
                <span className="material-symbols-outlined text-[68px]">{template.icon || 'diversity_3'}</span>
                <span className="text-[11px] font-bold text-[#9A7B1C]">{template.category}</span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[18px] font-extrabold text-[#7C6F1D]">مدير المدرسة</div>
                <div className="text-[15px] font-bold text-[#1F2937]">
                  {form.principalName || '........................................'}
                </div>
              </div>
            </div>
          </OfficialPageFrame>

          {/* PAGE 2: Formation Decision & Members Table */}
          <OfficialPageFrame form={effectiveForm}>
            <div className="space-y-5">
              <h2 className="text-center text-[22px] font-bold text-[#1D6FA5]">
                {template.title}
              </h2>

              <div className="space-y-3">
                <h3 className="text-[15px] font-bold text-[#1B5E4B] underline underline-offset-4">
                  {template.decisionHeading}
                </h3>
                <p className="text-[14px] font-bold leading-8 text-[#111827] text-justify">
                  {template.buildDecisionText(form.academicYear)}
                </p>
              </div>

              <table className="w-full border-collapse border border-[#1F2937] text-[13px] mt-4">
                <thead>
                  <tr className="bg-[#B8860B] text-white font-bold">
                    <th className="border border-[#1F2937] py-2.5 px-3 w-[38%] text-center">الاسم</th>
                    <th className="border border-[#1F2937] py-2.5 px-3 w-[34%] text-center">{template.colJobLabel}</th>
                    <th className="border border-[#1F2937] py-2.5 px-3 w-[28%] text-center">{template.colRoleLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {(form.members || []).map((m, idx) => (
                    <tr key={idx}>
                      <td className="border border-[#1F2937] py-2.5 px-3 font-semibold text-center text-[#111827]">
                        {m.name || '\u00A0'}
                      </td>
                      <td className="border border-[#1F2937] py-2.5 px-3 font-bold text-center text-[#1B5E4B]">
                        {m.jobTitle}
                      </td>
                      <td className="border border-[#1F2937] py-2.5 px-3 font-bold text-center text-[#1B5E4B]">
                        {m.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="pt-10 flex items-start justify-between px-10">
                <div className="text-center space-y-1.5 min-w-[140px]">
                  <div className="text-[13px] font-bold text-[#7C6F1D]">الختم الرسمي</div>
                  {stampSrc && (
                    <img
                      src={stampSrc}
                      alt="الختم الرسمي"
                      className="h-20 mx-auto object-contain opacity-90"
                    />
                  )}
                </div>
                <div className="text-center space-y-1.5 min-w-[180px]">
                  <div className="text-[15px] font-bold text-[#7C6F1D]">مدير المدرسة</div>
                  <div className="text-[13px] font-semibold text-[#111827]">
                    {form.principalName || '................................'}
                  </div>
                  {signatureSrc && (
                    <img
                      src={signatureSrc}
                      alt="توقيع مدير المدرسة"
                      className="h-14 mx-auto object-contain"
                    />
                  )}
                </div>
              </div>
            </div>
          </OfficialPageFrame>

          {/* PAGE 3: Duties & Signatures Table */}
          {cleanDuties.length > 0 && (
            <OfficialPageFrame form={effectiveForm}>
              <div className="space-y-4">
                <h3 className="text-[15px] font-bold text-[#1B5E4B] underline underline-offset-4">
                  {template.dutiesHeading}
                </h3>

                <ol className="list-decimal pr-6 space-y-1.5 text-[11.5px] leading-6 text-[#111827] font-medium">
                  {cleanDuties.map((duty, i) => (
                    <li key={i} className="text-justify">
                      {duty}
                    </li>
                  ))}
                </ol>

                <table className="w-full border-collapse border border-[#1F2937] text-[12px] mt-4">
                  <thead>
                    <tr className="bg-[#B8860B] text-white font-bold">
                      <th className="border border-[#1F2937] py-2 px-2.5 w-[30%] text-center">الاسم</th>
                      <th className="border border-[#1F2937] py-2 px-2.5 w-[28%] text-center">{template.colJobLabel}</th>
                      <th className="border border-[#1F2937] py-2 px-2.5 w-[22%] text-center">{template.colRoleLabel}</th>
                      <th className="border border-[#1F2937] py-2 px-2.5 w-[20%] text-center">التوقيع</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(form.members || []).map((m, idx) => (
                      <tr key={idx}>
                        <td className="border border-[#1F2937] py-2 px-2.5 font-semibold text-center text-[#111827]">
                          {m.name || '\u00A0'}
                        </td>
                        <td className="border border-[#1F2937] py-2 px-2.5 font-bold text-center text-[#1B5E4B]">
                          {m.jobTitle}
                        </td>
                        <td className="border border-[#1F2937] py-2 px-2.5 font-bold text-center text-[#1B5E4B]">
                          {m.role}
                        </td>
                        <td className="border border-[#1F2937] py-2 px-2.5" />
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pt-6 flex items-start justify-between px-10">
                  <div className="text-center space-y-1 min-w-[140px]">
                    <div className="text-[13px] font-bold text-[#7C6F1D]">الختم الرسمي</div>
                    {stampSrc && (
                      <img
                        src={stampSrc}
                        alt="الختم الرسمي"
                        className="h-20 mx-auto object-contain opacity-90"
                      />
                    )}
                  </div>
                  <div className="text-center space-y-1 min-w-[180px]">
                    <div className="text-[14px] font-bold text-[#7C6F1D]">مدير المدرسة</div>
                    <div className="text-[13px] font-semibold text-[#111827]">
                      {form.principalName || '................................'}
                    </div>
                    {signatureSrc && (
                      <img
                        src={signatureSrc}
                        alt="توقيع مدير المدرسة"
                        className="h-14 mx-auto object-contain"
                      />
                    )}
                  </div>
                </div>
              </div>
            </OfficialPageFrame>
          )}
        </div>
      </div>
    </div>
  );
}
