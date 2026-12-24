import { useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { buildFaqItems, GOVERNANCE_ITEMS } from './landingData';

export default function LandingGovernanceFaqFooter({
  auth,
  brand = {},
  contact = {},
  onboarding = {},
}) {
  const faqItems = useMemo(
    () => buildFaqItems(onboarding.activation_window),
    [onboarding.activation_window]
  );

  const nameAr = brand.name_ar || 'مدراك';
  const nameEn = brand.name_en || 'MIDRAK';
  const demoMinutes = onboarding.demo_duration_minutes || 25;
  const trialHref = auth?.user ? '/subscribe' : '/register';
  const demoHref = contact.demo_url || trialHref;
  const isExternalDemo = Boolean(contact.demo_url && /^https?:|^mailto:/.test(contact.demo_url));

  return (
    <>
      {/* 8. Trust & Data Governance Strip */}
      <section className="py-12 bg-[#F1F3EE] border-b border-[#DCE3DE]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-sm">
              <span className="text-xs font-medium text-[#0F4C35]">الحوكمة وأمن البيانات</span>
              <h2 className="text-xl font-semibold text-[#14211C] mt-1">سيادة كاملة لبيانات مدرستك</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
              {GOVERNANCE_ITEMS.map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#0F4C35] text-lg shrink-0 mt-0.5" aria-hidden="true">
                    {item.icon}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#14211C]">{item.title}</div>
                    <div className="text-xs leading-5 text-[#526059] mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9a. Clean FAQ Accordion */}
      <section id="faq" className="py-20 lg:py-24 border-b border-[#DCE3DE]">
        <div className="max-w-4xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-12">
            <span className="text-sm font-medium text-[#0F4C35]">الأسئلة الشائعة</span>
            <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-[#14211C] mt-2">
              إجابات مباشرة لأسئلة إدارات المدارس
            </h2>
          </div>

          <div className="bg-white border border-[#DCE3DE] rounded-lg divide-y divide-[#DCE3DE]">
            {faqItems.map((item, idx) => (
              <details key={item.q} name="faq-group" className="group" open={idx === 0}>
                <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none text-base font-semibold text-[#14211C] hover:text-[#0F4C35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35]">
                  <span>{item.q}</span>
                  <span
                    className="material-symbols-outlined text-[#526059] group-open:rotate-180 transition-transform shrink-0"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <div className="px-6 pb-6">
                  <p className="text-sm leading-7 text-[#526059]">{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9b. Understated Emerald Final CTA Band */}
      <section id="final-cta" className="py-20 lg:py-24 bg-[#0F4C35] text-white">
        <div className="max-w-4xl mx-auto px-6 lg:px-10 text-center flex flex-col items-center gap-6">
          <span className="text-sm font-medium text-[#E6F0EC]">جاهز للبدء</span>
          <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-white text-balance">
            انقل مدرستك من المتابعة اليدوية إلى الانضباط المؤسسي
          </h2>
          <p className="text-base lg:text-lg text-[#E6F0EC] max-w-xl">
            احجز جلسة عرض مباشرة مدتها {demoMinutes} دقيقة مع فريق {nameAr} لاستعراض الحقائب المناسبة لمرحلتك الدراسية.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {isExternalDemo ? (
              <a
                href={demoHref}
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-md bg-white text-[#0F4C35] text-sm font-semibold hover:bg-[#E6F0EC] transition-colors"
              >
                احجز عرضاً للمدرسة
              </a>
            ) : (
              <Link
                href={demoHref}
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-md bg-white text-[#0F4C35] text-sm font-semibold hover:bg-[#E6F0EC] transition-colors"
              >
                احجز عرضاً للمدرسة
              </Link>
            )}
            <Link
              href={trialHref}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-md bg-transparent text-white border border-white/40 text-sm font-semibold hover:border-white transition-colors"
            >
              ابدأ التجربة المجانية
            </Link>
          </div>
        </div>
      </section>

      {/* 9c. Structured Multi-Column Footer */}
      <footer className="bg-white border-t border-[#DCE3DE] py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#DCE3DE]">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-[#0F4C35] flex items-center justify-center text-white" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <path d="M14 17.5h7M17.5 14v7" />
                  </svg>
                </div>
                <span className="text-lg font-semibold text-[#14211C]">{nameAr}</span>
              </div>
              <p className="text-sm text-[#526059]">
                نظام التشغيل المدرسي المعياري المصمم لإدارة المدارس الأهلية والعالمية والحكومية في المملكة العربية السعودية.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-[#14211C] mb-1">الحقائب الرئيسية</h3>
              <a href="#toolkits" className="text-sm text-[#526059] hover:text-[#0F4C35]">القيادة المدرسية والتقويم الذاتي</a>
              <a href="#toolkits" className="text-sm text-[#526059] hover:text-[#0F4C35]">الشؤون التعليمية والجدول الذكي</a>
              <a href="#toolkits" className="text-sm text-[#526059] hover:text-[#0F4C35]">الصندوق المدرسي 17 محوراً</a>
              <a href="#toolkits" className="text-sm text-[#526059] hover:text-[#0F4C35]">رادار نَبِّهْ وبطاقات ارتقاء</a>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-[#14211C] mb-1">المنصة</h3>
              <a href="#story" className="text-sm text-[#526059] hover:text-[#0F4C35]">كيف تعمل المنصة</a>
              <a href="#pricing" className="text-sm text-[#526059] hover:text-[#0F4C35]">الباقات والأسعار</a>
              <a href="#faq" className="text-sm text-[#526059] hover:text-[#0F4C35]">الأسئلة الشائعة</a>
              <Link href={trialHref} className="text-sm text-[#526059] hover:text-[#0F4C35]">
                البدء والاشتراك
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-[#14211C] mb-1">الحوكمة والتواصل</h3>
              <span className="text-sm text-[#526059]">{contact.city || 'المملكة العربية السعودية'}</span>
              <a
                href={`mailto:${contact.email || 'contact@midrak.sa'}`}
                className="font-midrak-mono text-xs text-[#526059] hover:text-[#0F4C35]"
              >
                {contact.email || 'contact@midrak.sa'}
              </a>
              <span className="text-sm text-[#526059]">عزل منطقي كامل وأمن بيانات</span>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#526059]">
            <span>© {new Date().getFullYear()} {nameAr} ({nameEn}). جميع الحقوق محفوظة.</span>
            <span>بُني بعناية لخدمة التعليم في المملكة</span>
          </div>
        </div>
      </footer>
    </>
  );
}
