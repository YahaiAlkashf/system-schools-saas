import { useMemo, useState } from 'react';
import { buildToolkitsData } from './landingData';
import { Reveal } from './fx';

export default function LandingToolkitsDirectory({ demoSchoolName }) {
  const toolkits = useMemo(() => buildToolkitsData(demoSchoolName || undefined), [demoSchoolName]);
  const [i, setI] = useState(0);
  const t = toolkits[i];

  return (
    <section id="toolkits" className="py-20 lg:py-24 bg-[var(--card)] border-b border-[var(--line)]">
      <div className="max-w-6xl mx-auto px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">12 حقيبة تنظيمية</span>
          <h2 className="h2 mt-2">حقائب تغطي جميع أقسام المدرسة</h2>
          <p className="mt-3 text-[var(--muted)] leading-8">اختر حقيبة لاستعراض ما تقدمه. فعّل ما تحتاجه الآن وأضف الباقي لاحقاً.</p>
        </Reveal>

        <div className="mt-10 grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 content-start" role="tablist" aria-label="الحقائب">
            {toolkits.map((k, idx) => (
              <button key={k.code} role="tab" aria-selected={idx === i} onClick={() => setI(idx)} className="tab text-right px-4 py-3 text-sm font-medium leading-6">
                {k.title}
              </button>
            ))}
          </div>

          <div key={t.code} className="lg:col-span-7 card p-6 lg:p-8 swap self-start bg-[var(--bg)]">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-semibold text-[var(--muted)]" dir="ltr">{t.code}</span>
              <span className="text-xs px-3 py-1 rounded-full bg-[var(--green-soft)] text-[var(--green)] font-medium">{t.badge}</span>
            </div>
            <h3 className="mt-3 text-2xl font-bold">{t.title}</h3>
            <p className="mt-3 text-[var(--muted)] leading-8">{t.desc}</p>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              {t.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
                  <div className="text-xs text-[var(--muted)]">{m.label}</div>
                  <div className="mt-1 font-bold text-[var(--green)]">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
