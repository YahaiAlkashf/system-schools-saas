import { useState } from 'react';
import DocumentPageShell from './DocumentPageShell';
import { useSchoolStampSelector } from '../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../Common/SchoolStampSelector';

function renderHighlightedValue(row) {
  if (Array.isArray(row.value)) {
    return (
      <div className="space-y-1">
        {row.value.map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
      </div>
    );
  }

  if (row.isRedValue) {
    return <span className="text-[#C00000] font-bold">{row.value}</span>;
  }

  if (row.highlightText && typeof row.value === 'string' && row.value.includes(row.highlightText)) {
    const parts = row.value.split(row.highlightText);
    return (
      <>
        {parts[0]}
        <span className="text-[#C00000] font-semibold">{row.highlightText}</span>
        {parts[1]}
      </>
    );
  }

  return row.value;
}

export default function AssignmentPreviewPanel({ template, form }) {
  const [zoom, setZoom] = useState(0.68);
  const {
    schoolOptions,
    selectedKey,
    setSelectedKey,
    activeSchoolName,
    activeStampSrc: stampSrc,
    signatureSrc,
  } = useSchoolStampSelector(form.schoolName);
  const effectiveSchoolName = schoolOptions.length > 1 ? activeSchoolName : form.schoolName;

  return (
    <div className="bg-[#EAEEF3] dark:bg-[#181C20] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col h-full overflow-hidden">
      {/* Preview Toolbar */}
      <div className="px-4 py-3 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">visibility</span>
          <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            معاينة حية ({template.pagesCount} صفحات A4)
          </span>
        </div>

        <SchoolStampSelector
          compact
          schoolOptions={schoolOptions}
          selectedKey={selectedKey}
          onChange={(key) => setSelectedKey(key)}
        />

        <div className="flex items-center gap-1">
          {[
            { label: '60%', val: 0.6 },
            { label: '68%', val: 0.68 },
            { label: '85%', val: 0.85 },
            { label: '100%', val: 1 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setZoom(opt.val)}
              className={`px-2 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                zoom === opt.val
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-bold'
                  : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable A4 Preview Area */}
      <div className="flex-1 overflow-auto p-5 flex flex-col items-center">
        <div
          className="assignment-print-area flex flex-col items-center gap-6 origin-top transition-transform duration-150"
          style={{
            transform: `scale(${zoom})`,
            marginBottom: `${(zoom - 1) * (template.pagesCount * 1123)}px`,
          }}
        >
          {/* ================= PAGE 1: DECISION PAGE ================= */}
          <DocumentPageShell schoolName={effectiveSchoolName} regionName={form.regionName}>
            {/* Decision Title Banner */}
            <div className="flex justify-center mb-6">
              <div className="bg-[#C5E0B4] border border-[#183642] px-10 py-2 min-w-[490px] text-center">
                <h2 className="text-base font-extrabold text-[#183642]">
                  {template.decisionTitle}
                </h2>
              </div>
            </div>

            {/* Meta Info Row: Day | Date | Duration */}
            <div className="flex items-center justify-between text-sm text-[#183642] font-semibold mb-5 px-2">
              <div>
                <span>اليوم: </span>
                <span className="font-bold">{form.day || '..................'}</span>
              </div>
              <div>
                <span>التاريخ: </span>
                <span className="font-bold font-mono" dir="ltr">
                  {form.hijriDate || '.... / .... / ١٤٤'}
                </span>
                <span> هـ</span>
              </div>
              <div>
                <span>المدة: </span>
                <span className="font-bold">{form.duration || 'عام دراسي'}</span>
              </div>
            </div>

            {/* Civil ID & Assignee Name Table */}
            <table className="w-full border-collapse mb-7 text-sm">
              <thead>
                <tr className="bg-[#7CC566] text-[#183642] font-bold text-center">
                  <th className="border border-[#183642] py-2 px-4 w-[32%]">رقم السجل المدني</th>
                  <th className="border border-[#183642] py-2 px-4 w-[68%]">الاسم</th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-center font-bold text-[#183642]">
                  <td className="border border-[#183642] py-2.5 px-4 font-mono h-10" dir="ltr">
                    {form.civilId || ''}
                  </td>
                  <td className="border border-[#183642] py-2.5 px-4 h-10">
                    {form.assigneeName || ''}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Official Decision Text */}
            <div className="space-y-4 text-[14.5px] leading-[1.95] text-[#183642] text-justify">
              <p className="font-bold">
                أنا مدير المدرسة: <span className="font-extrabold">{form.principalName || '................................'}</span>
              </p>

              <p>{template.decisionIntro}</p>

              <p className="font-bold">{template.buildDecisionMain(form)}</p>

              <p>{template.decisionGoal}</p>

              <p>{template.decisionAdvice}</p>

              <p className="text-center font-bold pt-2">{template.decisionClosing}</p>
            </div>

            {/* Assignee Signature */}
            <div className="mt-8 space-y-2.5 text-sm font-bold text-[#183642]">
              <div>
                <span>اسم المكلف: </span>
                <span className="font-extrabold">{form.assigneeName || '....................................'}</span>
              </div>
              <div>
                <span>التوقيع: </span>
                <span className="text-slate-400">....................................</span>
              </div>
            </div>

            {/* Stamp & Principal Signature */}
            <div className="mt-8 grid grid-cols-2 text-center text-sm font-bold text-[#183642] items-start">
              <div className="space-y-1.5">
                <p>الختم</p>
                {stampSrc && (
                  <img
                    src={stampSrc}
                    alt="الختم الرسمي"
                    className="h-20 mx-auto object-contain opacity-90"
                  />
                )}
              </div>
              <div className="space-y-1.5">
                <p>مدير المدرسة</p>
                <p className="font-extrabold">{form.principalName || ''}</p>
                {signatureSrc && (
                  <img
                    src={signatureSrc}
                    alt="توقيع مدير المدرسة"
                    className="h-14 mx-auto object-contain"
                  />
                )}
              </div>
            </div>

            {/* Copies List */}
            <div className="mt-auto pt-8 text-xs font-semibold text-[#183642] space-y-1.5 pr-10">
              {template.copies.map((copy, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="font-bold">✓</span>
                  <span>{copy}</span>
                </div>
              ))}
            </div>
          </DocumentPageShell>

          {/* ================= SUBSEQUENT PAGES: JOB CARD & DUTIES ================= */}
          {template.dutiesPages.map((page, pIdx) => (
            <DocumentPageShell
              key={pIdx}
              schoolName={form.schoolName}
              regionName={form.regionName}
            >
              {/* Job Description Table (on Page 2) */}
              {page.showJobCard && (
                <table className="w-full border-collapse mb-5 text-[13px]">
                  <tbody>
                    {template.jobCard.map((row, rIdx) => (
                      <tr key={rIdx}>
                        <td className="border border-[#183642] bg-[#7CC566] text-white font-bold text-center py-2 px-3 w-[25%] align-middle">
                          {row.label}
                        </td>
                        <td className="border border-[#183642] bg-white text-[#183642] font-medium py-2 px-3.5 w-[75%] leading-relaxed">
                          {renderHighlightedValue(row)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Duties Heading */}
              {page.showJobCard && (
                <h3 className="text-sm font-extrabold text-[#183642] underline mb-3">
                  المهام والمسؤوليات الوظيفية:
                </h3>
              )}

              {/* Continuation Paragraph if any */}
              {page.continuationText && (
                <p className="text-[13px] leading-[1.75] text-[#183642] mb-2 text-justify">
                  {page.continuationText}
                </p>
              )}

              {/* Numbered Duties List */}
              <ol
                start={page.startNumber}
                className="list-decimal pr-6 space-y-1.5 text-[12.8px] leading-[1.7] text-[#183642] text-justify"
              >
                {page.duties.map((duty, dIdx) => (
                  <li key={dIdx}>{duty}</li>
                ))}
              </ol>

              {/* Regulatory Notes */}
              {page.notes && (
                <div className="mt-5 space-y-1.5 text-[12.5px] leading-[1.65] text-[#183642]">
                  <p className="font-bold">{page.notesTitle}</p>
                  {page.notes.map((note, nIdx) => (
                    <p key={nIdx}>* {note}</p>
                  ))}
                </div>
              )}

              {/* End Signature Block */}
              {page.showSignatureAtEnd && (
                <div className="mt-auto pt-6 space-y-2.5 text-sm font-bold text-[#183642]">
                  <div>
                    <span>اسم المكلف: </span>
                    <span className="font-extrabold">{form.assigneeName || '....................................'}</span>
                  </div>
                  <div>
                    <span>التوقيع: </span>
                    <span className="text-slate-400">....................................</span>
                  </div>
                </div>
              )}
            </DocumentPageShell>
          ))}
        </div>
      </div>
    </div>
  );
}
