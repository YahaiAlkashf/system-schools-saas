import { useMemo, useState } from 'react';
import { buildToolkitsData } from './landingData';

export default function LandingToolkitsDirectory({ demoSchoolName }) {
  const toolkits = useMemo(() => buildToolkitsData(demoSchoolName), [demoSchoolName]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const active = toolkits[selectedIndex] || toolkits[0];

  return (
    <section id="toolkits" className="py-20 lg:py-24 bg-white border-b border-[#DCE3DE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-sm font-medium text-[#0F4C35]">الهيكل المعياري للنظام</span>
            <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-[#14211C] mt-2">
              12 حقيبة تنظيمية تعمل معاً أو تُفعَّل حسب باقة المدرسة
            </h2>
          </div>
          <p className="text-sm text-[#526059] max-w-sm">
            اختر أي حقيبة من الفهرس لاستعراض وظيفتها ونموذج شاشتها التشغيلية. التفعيل مرن ومعياري وفق احتياج كل مدرسة.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Right Column: 12 Selectable Options */}
          <div
            className="lg:col-span-5 border border-[#DCE3DE] rounded-lg divide-y divide-[#DCE3DE] bg-[#F7F8F5] overflow-hidden"
            role="listbox"
            aria-label="فهرس الحقائب التنظيمية الـ 12"
          >
            {toolkits.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(idx)}
                  className={[
                    'w-full text-right px-4 py-3.5 flex items-center justify-between gap-3 border-r-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C35]',
                    isSelected
                      ? 'bg-white border-[#0F4C35]'
                      : 'border-transparent hover:bg-white/70',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={[
                        'font-midrak-mono text-xs tabular-nums shrink-0',
                        isSelected ? 'text-[#0F4C35]' : 'text-[#526059]',
                      ].join(' ')}
                    >
                      {num}
                    </span>
                    <span className="text-sm font-semibold text-[#14211C] truncate">
                      {item.title}
                    </span>
                  </div>
                  <span
                    className={[
                      'text-xs font-medium shrink-0',
                      isSelected ? 'text-[#0F4C35]' : 'text-[#526059]',
                    ].join(' ')}
                  >
                    {item.shortTag}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Left Column: Framed Preview + Description */}
          <div className="lg:col-span-7 bg-[#F7F8F5] border border-[#DCE3DE] rounded-xl p-6 lg:p-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#DCE3DE]">
              <div>
                <span className="font-midrak-mono text-xs text-[#0F4C35] tabular-nums">
                  {active.code}
                </span>
                <h3 className="text-2xl font-semibold text-[#14211C] mt-1">{active.title}</h3>
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#E6F0EC] text-[#0F4C35]">
                {active.badge}
              </span>
            </div>

            <p className="text-base leading-7 text-[#526059]">{active.desc}</p>

            {/* Framed UI Preview */}
            <div className="bg-white border border-[#DCE3DE] rounded-lg p-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DCE3DE] gap-3">
                <span className="text-sm font-semibold text-[#14211C]">{active.header}</span>
                <span className="font-midrak-mono text-xs text-[#526059] shrink-0">A4 / PDF</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {active.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-4 rounded-md bg-[#F7F8F5] border border-[#DCE3DE]"
                  >
                    <div className="text-xs font-medium text-[#526059]">{m.label}</div>
                    <div className="text-xl font-semibold text-[#0F4C35] tabular-nums mt-1">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-[#526059] text-sm pt-1">
              <span className="material-symbols-outlined text-[#B98B2E] text-base shrink-0" aria-hidden="true">
                tune
              </span>
              <span>
                تُفعَّل الحقائب بشكل معياري حسب باقة المدرسة واحتياجها التشغيلي دون تعقيد على بقية الفريق.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
