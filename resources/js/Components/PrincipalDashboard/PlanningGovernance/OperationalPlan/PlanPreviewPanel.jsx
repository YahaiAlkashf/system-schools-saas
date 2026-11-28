import { useMemo, useState } from 'react';
import { buildPlanPages, defaultLogoUrl, PLAN_DOC_CSS } from './planDocument';

export default function PlanPreviewPanel({ plan }) {
  const [zoom, setZoom] = useState(0.55);
  const pages = useMemo(() => buildPlanPages(plan, defaultLogoUrl()), [plan]);

  return (
    <div className="bg-[#EEF0F3] dark:bg-[#101316] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col h-full overflow-hidden">
      <style>{PLAN_DOC_CSS}</style>

      {/* Preview Toolbar (hidden on print) */}
      <div className="no-print px-4 py-2.5 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
          <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">preview</span>
          <span>معاينة الخطة التشغيلية (A4 أفقي)</span>
          <span className="text-[11px] font-normal text-[#5A6577] dark:text-[#9AA3AF]">— {pages.length} صفحات</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.05).toFixed(2)))}
            className="w-7 h-7 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">remove</span>
          </button>
          <span className="text-[11px] font-mono font-semibold text-[#4A5568] dark:text-[#CBD5E1] w-11 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1, +(z + 0.05).toFixed(2)))}
            className="w-7 h-7 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>
        </div>
      </div>

      {/* Scrollable landscape A4 pages */}
      <div className="flex-1 overflow-auto p-5">
        <div className="assignment-print-area op-print-area flex flex-col items-center gap-6" style={{ zoom }}>
          {pages.map((page) => (
            <div
              key={page.key}
              className="assignment-a4-page op-landscape-page w-[297mm] min-h-[210mm] bg-white shadow-md px-[17mm] py-[15mm]"
            >
              <div className="op-doc" dangerouslySetInnerHTML={{ __html: page.html }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
