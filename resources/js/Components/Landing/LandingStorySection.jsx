import { useEffect, useRef, useState } from 'react';

const PILLARS = [
  {
    code: '01 / التشغيل الصباحي',
    icon: 'monitoring',
    title: 'غرفة العمليات اليومية والقرار بالاستثناءات',
    desc: 'بدلاً من تصفح عشرات التقارير، تعرض غرفة العمليات درجة الحاكم الذكي، نسبة الحضور اليومي، الاعتمادات المعلّقة، وحصص الانتظار في شاشة واحدة قبل بدء اليوم.',
  },
  {
    code: '02 / المالية والعُهد',
    icon: 'account_balance',
    title: 'الصندوق المدرسي والمالية وجرد الأصول QR',
    desc: 'ضبط 17 محوراً للصندوق المدرسي مع طباعة سندات قبض وصرف بصيغة A4 جاهزة للاعتماد، مقترنة بملصقات QR لجرد المعامل والأجهزة والعُهد.',
  },
  {
    code: '03 / الرعاية والأسرة',
    icon: 'radar',
    title: 'رادار «نَبِّهْ» وبطاقات «ارتقاء» وتواصل الأسرة',
    desc: 'اكتشاف مبكر لأنماط الغياب والتراجع عبر رادار «نَبِّهْ»، ومشاركة ولي الأمر بطاقات «ارتقاء» بتقييم من 1 إلى 5 في الانضباط والسلوك والتحصيل مع نصائح تربوية عبر واتساب.',
  },
];

export default function LandingStorySection() {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = null;

    const updateFromScroll = () => {
      rafId = null;
      if (reducedMotion.matches || window.innerWidth < 1024) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

      const nextIdx = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSelectPillar = (idx) => {
    setActiveIndex(idx);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || window.innerWidth < 1024 || !trackRef.current) return;

    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, rect.height - window.innerHeight);
    const ratios = [0.05, 0.5, 0.92];
    const targetY = trackTop + scrollable * ratios[idx];

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const getCardState = (idx) => {
    if (idx === activeIndex) return 'active';
    return idx < activeIndex ? 'before' : 'after';
  };

  return (
    <section
      id="story"
      ref={trackRef}
      className="overflow-x-clip border-b border-[#DCE3DE] lg:min-h-[230vh]"
    >
      <div className="lg:sticky lg:top-20 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-2xl mb-10 lg:mb-12">
            <span className="text-sm font-medium text-[#0F4C35]">كيف تعمل منصة مدراك</span>
            <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-[#14211C] mt-2 text-balance">
              ثلاث ركائز تشغيلية تنفصل وتتكامل حسب احتياج يومك الدراسي
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Right Column: 3 Sequential Pillar Tabs */}
            <div className="lg:col-span-5 flex flex-col gap-3.5" role="tablist" aria-label="ركائز منصة مدراك">
              {PILLARS.map((pillar, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={pillar.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectPillar(idx)}
                    className={[
                      'text-right p-5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35]',
                      isActive
                        ? 'border-[#0F4C35] bg-white'
                        : 'border-[#DCE3DE] bg-[#F7F8F5] hover:border-[#85948D]',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={[
                          'font-midrak-mono text-xs tabular-nums',
                          isActive ? 'text-[#0F4C35]' : 'text-[#526059]',
                        ].join(' ')}
                      >
                        {pillar.code}
                      </span>
                      <span
                        className={[
                          'material-symbols-outlined text-lg',
                          isActive ? 'text-[#0F4C35]' : 'text-[#526059]',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {pillar.icon}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#14211C] mb-1.5">{pillar.title}</h3>
                    <p className="text-sm leading-6 text-[#526059]">{pillar.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Left Column: 3D Perspective Stage */}
            <div className="lg:col-span-7">
              <div className="bg-[#F1F3EE] border border-[#DCE3DE] rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="story-3d-stage relative min-h-[300px]">
                  {/* Panel 0: Daily Operations */}
                  <div
                    data-state={getCardState(0)}
                    aria-hidden={activeIndex !== 0}
                    className={[
                      'story-3d-card w-full',
                      activeIndex === 0 ? 'relative' : 'hidden lg:block lg:absolute lg:inset-0',
                    ].join(' ')}
                  >
                    <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 paper-shadow-md">
                      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DCE3DE]">
                        <div>
                          <span className="text-xs font-medium text-[#0F4C35]">مباشر • غرفة العمليات اليومية</span>
                          <h4 className="text-lg font-semibold text-[#14211C]">ملخص الاستثناءات والتغطية</h4>
                        </div>
                        <span className="font-midrak-mono text-xs text-[#526059] bg-[#F7F8F5] px-2.5 py-1 rounded border border-[#DCE3DE] tabular-nums">
                          الحاكم 92/100
                        </span>
                      </div>
                      <div className="divide-y divide-[#DCE3DE]">
                        <div className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#B98B2E] shrink-0" aria-hidden="true" />
                            <span className="text-sm text-[#14211C]">حصة انتظار: الصف الثاني ثانوي (أ) — رياضيات</span>
                          </div>
                          <span className="text-xs font-medium text-[#0F4C35] bg-[#E6F0EC] px-2.5 py-1 rounded shrink-0">
                            تم إسناد بديل
                          </span>
                        </div>
                        <div className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#0F4C35] shrink-0" aria-hidden="true" />
                            <span className="text-sm text-[#14211C]">معاملات بانتظار اعتماد مدير المدرسة</span>
                          </div>
                          <span className="text-xs font-medium text-[#526059] shrink-0">4 نماذج بالختم</span>
                        </div>
                        <div className="py-3 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#BA1A1A] shrink-0" aria-hidden="true" />
                            <span className="text-sm text-[#14211C]">تنبيهات «نَبِّهْ» للغياب المتكرر بدون عذر</span>
                          </div>
                          <span className="text-xs font-medium text-[#690005] bg-[#FFEDEA] px-2.5 py-1 rounded shrink-0">
                            3 حالات مفتوحة
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Panel 1: School Fund & QR Assets */}
                  <div
                    data-state={getCardState(1)}
                    aria-hidden={activeIndex !== 1}
                    className={[
                      'story-3d-card w-full',
                      activeIndex === 1 ? 'relative' : 'hidden lg:block lg:absolute lg:inset-0',
                    ].join(' ')}
                  >
                    <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 paper-shadow-md">
                      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DCE3DE]">
                        <div>
                          <span className="text-xs font-medium text-[#0F4C35]">الصندوق المدرسي • 17 محوراً</span>
                          <h4 className="text-lg font-semibold text-[#14211C]">سجل الحركات المالية وجرد QR</h4>
                        </div>
                        <span className="text-xs font-medium text-[#5E4200] bg-[#FBF5E8] px-2.5 py-1 rounded border border-[#B98B2E]">
                          قالب A4 معتمد
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div className="p-4 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                          <div className="text-xs font-medium text-[#526059]">إجمالي المقصف والأنشطة</div>
                          <div className="text-2xl font-semibold text-[#0F4C35] tabular-nums mt-1">34,800 ر.س</div>
                        </div>
                        <div className="p-4 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                          <div className="text-xs font-medium text-[#526059]">الأجهزة الممسوحة بـ QR</div>
                          <div className="text-2xl font-semibold text-[#14211C] tabular-nums mt-1">312 / 315</div>
                        </div>
                      </div>
                      <div className="p-3 rounded bg-[#F1F3EE] border border-[#DCE3DE] flex items-center justify-between gap-3">
                        <span className="text-sm text-[#14211C]">سند صرف #409 — صيانة معمل الحاسب</span>
                        <span className="font-midrak-mono text-xs text-[#526059] tabular-nums">1,450.00 ر.س</span>
                      </div>
                    </div>
                  </div>

                  {/* Panel 2: Nabbih Radar & Real Irtiqaa (1-5 ratings + tips + WhatsApp) */}
                  <div
                    data-state={getCardState(2)}
                    aria-hidden={activeIndex !== 2}
                    className={[
                      'story-3d-card w-full',
                      activeIndex === 2 ? 'relative' : 'hidden lg:block lg:absolute lg:inset-0',
                    ].join(' ')}
                  >
                    <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 paper-shadow-md">
                      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DCE3DE]">
                        <div>
                          <span className="text-xs font-medium text-[#0F4C35]">رادار «نَبِّهْ» والمستشار الأسري «ارتقاء»</span>
                          <h4 className="text-lg font-semibold text-[#14211C]">بطاقة التقدم الأسري والتدخل المبكر</h4>
                        </div>
                        <span className="text-xs font-medium text-[#0F4C35] bg-[#E6F0EC] px-2.5 py-1 rounded">
                          إرسال عبر واتساب
                        </span>
                      </div>
                      <div className="flex flex-col gap-3">
                        <div className="p-4 rounded bg-[#F7F8F5] border border-[#DCE3DE] space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-sm font-semibold text-[#14211C]">بطاقة تقدم «ارتقاء» الأسبوعية</div>
                            <span className="text-xs font-medium text-[#0F4C35]">مُرسلة لولي الأمر</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="p-2 rounded bg-white border border-[#DCE3DE]">
                              <div className="text-[11px] text-[#526059]">الانضباط</div>
                              <div className="text-sm font-bold text-[#0F4C35] tabular-nums">5 / 5</div>
                            </div>
                            <div className="p-2 rounded bg-white border border-[#DCE3DE]">
                              <div className="text-[11px] text-[#526059]">السلوك</div>
                              <div className="text-sm font-bold text-[#0F4C35] tabular-nums">4 / 5</div>
                            </div>
                            <div className="p-2 rounded bg-white border border-[#DCE3DE]">
                              <div className="text-[11px] text-[#526059]">التحصيل</div>
                              <div className="text-sm font-bold text-[#0F4C35] tabular-nums">5 / 5</div>
                            </div>
                          </div>
                          <p className="text-xs text-[#526059]">
                            نصيحة تربوية مرفقة: تعزيز جدول المذاكرة المسائي والاستمرار في المشاركة الصفية.
                          </p>
                        </div>

                        <div className="p-3.5 rounded bg-[#F7F8F5] border border-[#DCE3DE] flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#14211C]">تنبيه رادار «نَبِّهْ» — مؤشر حضور</div>
                            <div className="text-xs text-[#526059]">رصد نمط غياب متكرر وإحالة فورية للموجّه الطلابي</div>
                          </div>
                          <span className="text-xs font-medium text-[#5E4200] bg-[#FBF5E8] px-2 py-0.5 rounded shrink-0">
                            إحالة للموجّه
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#DCE3DE] text-[#526059] text-xs font-medium">
                  <span>تحديث فوري في سجل المدرسة الموحّد</span>
                  <span className="font-midrak-mono tabular-nums">SYNC: ACTIVE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
