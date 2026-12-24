import { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';

export default function LandingHero({ auth, onboarding = {}, demoUrl = null }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = null;

    const update = () => {
      rafId = null;
      if (reducedMotion.matches || window.innerWidth < 1024) {
        stage.style.setProperty('--hero-p', '0');
        return;
      }

      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height * 0.75);
      const raw = (-rect.top) / travel;
      const progress = Math.max(0, Math.min(1, raw));
      stage.style.setProperty('--hero-p', progress.toFixed(4));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const primaryCtaHref = demoUrl || (auth?.user ? '/subscribe' : '/register');
  const isExternalDemo = Boolean(demoUrl && /^https?:|^mailto:/.test(demoUrl));
  const activationWindow = onboarding.activation_window || 'خلال 48 ساعة عمل';

  return (
    <section
      ref={sectionRef}
      className="overflow-x-clip pt-12 pb-20 lg:pt-14 lg:pb-24 border-b border-[#DCE3DE]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Right Column: Editorial Headline & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-white border border-[#DCE3DE]">
              <span className="w-2 h-2 rounded-full bg-[#B98B2E]" aria-hidden="true" />
              <span className="text-xs font-medium text-[#526059]">
                نظام التشغيل المدرسي للمؤسسات التعليمية في المملكة
              </span>
            </div>

            <h1 className="text-[32px] leading-[42px] lg:text-[48px] lg:leading-[60px] font-bold text-[#14211C] text-balance">
              مدرستك كاملةً، من غرفة عمليات الصباح إلى ملف الاعتماد
            </h1>

            <p className="text-base lg:text-lg leading-[30px] text-[#526059] max-w-xl">
              استبدل جداول الإكسل المبعثرة ومجموعات الواتساب المتفرقة بنظام تشغيلي موحّد يضبط الحضور، الصندوق المدرسي، وشواهد التقويم الذاتي في سجل واحد.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {isExternalDemo ? (
                <a
                  href={primaryCtaHref}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-md bg-[#0F4C35] text-white text-sm font-semibold border border-[#0F4C35] hover:bg-[#14211C] hover:border-[#14211C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] focus-visible:ring-offset-2 transition-colors"
                >
                  احجز عرضاً للمدرسة
                </a>
              ) : (
                <Link
                  href={primaryCtaHref}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-md bg-[#0F4C35] text-white text-sm font-semibold border border-[#0F4C35] hover:bg-[#14211C] hover:border-[#14211C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] focus-visible:ring-offset-2 transition-colors"
                >
                  احجز عرضاً للمدرسة
                </Link>
              )}

              <a
                href="#pricing"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-md bg-white text-[#14211C] text-sm font-semibold border border-[#DCE3DE] hover:border-[#0F4C35] hover:text-[#0F4C35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] focus-visible:ring-offset-2 transition-colors"
              >
                استعرض الباقات
              </a>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-6 text-[#526059] text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#0F4C35] text-base" aria-hidden="true">
                  verified
                </span>
                تفعيل {activationWindow}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#0F4C35] text-base" aria-hidden="true">
                  shield_lock
                </span>
                عزل منطقي كامل لبيانات كل مدرسة
              </span>
            </div>
          </div>

          {/* Left Column: Scroll-Driven 3D Isometric Stacked Deck */}
          <div
            ref={stageRef}
            className="lg:col-span-6 iso-deck-stage py-6 lg:py-12 flex items-center justify-center"
          >
            <div className="relative w-full max-w-lg min-h-[380px] flex flex-col lg:block gap-4 lg:gap-0">
              {/* Layer 3 (Back): ملف الاعتماد والتقويم الذاتي */}
              <div className="iso-card-layer iso-card-back lg:absolute lg:-top-6 lg:-left-4 w-full lg:w-11/12 bg-white border border-[#DCE3DE] rounded-xl paper-shadow-md overflow-hidden z-10">
                <div className="bg-[#0F4C35] text-white px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      fact_check
                    </span>
                    <span className="text-sm font-semibold">ملف الاعتماد والتقويم الذاتي</span>
                  </div>
                  <span className="font-midrak-mono text-xs tabular-nums bg-white/15 px-2 py-0.5 rounded">
                    52 / 52
                  </span>
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium text-[#526059]">نسبة جاهزية الشواهد</span>
                    <span className="text-2xl font-semibold text-[#0F4C35] tabular-nums">94.2%</span>
                  </div>
                  <div className="h-2 flex-1 bg-[#EBF0EC] rounded-full overflow-hidden">
                    <div className="h-full bg-[#0F4C35] w-11/12" />
                  </div>
                </div>
              </div>

              {/* Layer 2 (Middle): الصندوق المدرسي وجرد الأصول QR */}
              <div className="iso-card-layer iso-card-mid lg:absolute lg:top-8 lg:left-2 w-full lg:w-11/12 bg-white border border-[#DCE3DE] rounded-xl paper-shadow-md p-5 z-20">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#DCE3DE]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#B98B2E]" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[#14211C]">الصندوق المدرسي والأصول QR</span>
                  </div>
                  <span className="text-xs font-medium text-[#5E4200] bg-[#FBF5E8] px-2 py-0.5 rounded">
                    17 محوراً
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 bg-[#F1F3EE] rounded border border-[#DCE3DE]">
                    <div className="text-[11px] font-medium text-[#526059]">الرصيد المتاح</div>
                    <div className="text-sm font-semibold text-[#14211C] tabular-nums mt-1">48,250 ر.س</div>
                  </div>
                  <div className="p-2.5 bg-[#F1F3EE] rounded border border-[#DCE3DE]">
                    <div className="text-[11px] font-medium text-[#526059]">سندات A4</div>
                    <div className="text-sm font-semibold text-[#14211C] tabular-nums mt-1">128 سند</div>
                  </div>
                  <div className="p-2.5 bg-[#F1F3EE] rounded border border-[#DCE3DE]">
                    <div className="text-[11px] font-medium text-[#526059]">أصول موثقة</div>
                    <div className="text-sm font-semibold text-[#0F4C35] tabular-nums mt-1">312 QR</div>
                  </div>
                </div>
              </div>

              {/* Layer 1 (Front): غرفة العمليات اليومية — REAL Midrak KPIs (demo values) */}
              <div className="iso-card-layer iso-card-front relative lg:mt-28 lg:mr-6 w-full lg:w-11/12 bg-white border border-[#DCE3DE] rounded-xl paper-shadow-lg p-5 z-30">
                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#DCE3DE]">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#0F4C35] text-lg" aria-hidden="true">
                      space_dashboard
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#14211C]">غرفة العمليات اليومية</div>
                      <div className="text-xs text-[#526059]">بيانات عرض توضيحية • الحاكم الذكي</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#E6F0EC] text-[#0F4C35] text-xs font-semibold tabular-nums">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F4C35]" aria-hidden="true" />
                    92 / 100
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div className="p-2.5 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                    <div className="text-[11px] text-[#526059]">الحضور اليومي</div>
                    <div className="text-lg font-semibold text-[#14211C] tabular-nums mt-0.5">97.8%</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                    <div className="text-[11px] text-[#526059]">تنبيهات «نَبِّهْ»</div>
                    <div className="text-lg font-semibold text-[#5E4200] tabular-nums mt-0.5">3</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                    <div className="text-[11px] text-[#526059]">اعتمادات القائد</div>
                    <div className="text-lg font-semibold text-[#0F4C35] tabular-nums mt-0.5">4</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#F7F8F5] border border-[#DCE3DE]">
                    <div className="text-[11px] text-[#526059]">تصعيدات حرجة</div>
                    <div className="text-lg font-semibold text-[#0F4C35] tabular-nums mt-0.5">0</div>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-[#F7F8F5] border border-[#DCE3DE] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#B98B2E] text-base shrink-0" aria-hidden="true">
                      verified_user
                    </span>
                    <span className="text-xs text-[#14211C]">
                      الحاكم الذكي: تغطية حصص الانتظار مكتملة ولا توجد تصعيدات حرجة
                    </span>
                  </div>
                  <span className="font-midrak-mono text-[11px] text-[#526059] tabular-nums shrink-0">
                    AI-GOV
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
