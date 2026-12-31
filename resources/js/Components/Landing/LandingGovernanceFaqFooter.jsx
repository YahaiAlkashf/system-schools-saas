import { useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { buildFaqItems, GOVERNANCE_ITEMS } from './landingData';
import { Reveal, Icon } from './fx';

export default function LandingGovernanceFaqFooter({ auth, brand = {}, contact = {}, onboarding = {} }) {
  const faq = useMemo(() => buildFaqItems(onboarding.activation_window), [onboarding.activation_window]);
  const nameAr = brand.name_ar || 'مدراك';
  const nameEn = brand.name_en || 'MIDRAK';
  const demoMinutes = onboarding.demo_duration_minutes || 25;
  const trialHref = auth?.user ? '/subscribe' : '/register';
  const demoHref = contact.demo_url || trialHref;
  const demoExternal = Boolean(contact.demo_url && /^https?:|^mailto:/.test(contact.demo_url));
  const Demo = demoExternal ? 'a' : Link;
  const email = contact.email || 'contact@midrak.sa';

  return (
    <>
      <section className="py-20 lg:py-24 bg-[var(--card)] border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">الحوكمة وأمن البيانات</span>
            <h2 className="h2 mt-2">سيادة كاملة على بيانات مدرستك</h2>
          </Reveal>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GOVERNANCE_ITEMS.map((g, i) => (
              <Reveal key={g.title} delay={i * 60}>
                <div className="h-full">
                  <span className="w-11 h-11 rounded-lg bg-[var(--green-soft)] text-[var(--green)] flex items-center justify-center"><Icon name={g.icon} size={22} /></span>
                  <h3 className="mt-4 font-semibold">{g.title}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-7">{g.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 lg:py-24 border-b border-[var(--line)]">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <Reveal className="text-center mb-10">
            <span className="eyebrow">الأسئلة الشائعة</span>
            <h2 className="h2 mt-2">إجابات مباشرة لإدارات المدارس</h2>
          </Reveal>
          <div className="card divide-y divide-[var(--line)]">
            {faq.map((f, i) => (
              <details key={f.q} name="faq" open={i === 0} className="group">
                <summary className="flex items-center justify-between gap-4 p-5 font-semibold hover:text-[var(--green)] transition-colors">
                  <span>{f.q}</span>
                  <Icon name="chevron" className="chev text-[var(--muted)]" />
                </summary>
                <p className="px-5 pb-5 text-sm leading-8 text-[var(--muted)]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="final-cta" className="py-20 bg-[var(--green)] text-white">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-4xl font-bold leading-snug">انقل مدرستك من المتابعة اليدوية إلى الانضباط المؤسسي</h2>
          <p className="mt-4 text-white/80 leading-8">احجز جلسة عرض مباشرة مدتها {demoMinutes} دقيقة مع فريق {nameAr} لاستعراض الحقائب المناسبة لمرحلتك الدراسية.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Demo href={demoHref} className="btn btn-light">احجز عرضاً للمدرسة</Demo>
            <Link href={trialHref} className="btn border-white/40 text-white hover:bg-white/10">ابدأ التجربة المجانية</Link>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--card)] py-12">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-[var(--line)]">
            <div>
              <div className="flex items-center gap-3">
                <img src="/images/brand/midrak-logo.jpg" alt={nameAr} className="h-10 w-10 rounded-lg object-cover border border-[var(--line)]" />
                <span className="font-bold text-lg">{nameAr}</span>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)] leading-7">نظام التشغيل المدرسي المعياري لإدارة المدارس الأهلية والعالمية والحكومية في المملكة العربية السعودية.</p>
            </div>
            <Col title="الحقائب الرئيسية" items={[['#toolkits', 'القيادة المدرسية والتقويم الذاتي'], ['#toolkits', 'الشؤون التعليمية والجدول'], ['#toolkits', 'الصندوق المدرسي'], ['#toolkits', 'التوجيه الطلابي «نَبِّهْ»']]} />
            <Col title="المنصة" items={[['#how', 'كيف تعمل المنصة'], ['#pricing', 'الباقات والأسعار'], ['#faq', 'الأسئلة الشائعة']]}>
              <Link href={trialHref} className="text-sm text-[var(--muted)] hover:text-[var(--green)]">البدء والاشتراك</Link>
            </Col>
            <div className="flex flex-col gap-2.5">
              <h3 className="font-semibold mb-1">التواصل</h3>
              <span className="text-sm text-[var(--muted)]">{contact.city || 'المملكة العربية السعودية'}</span>
              <a href={`mailto:${email}`} className="text-sm text-[var(--muted)] hover:text-[var(--green)]" dir="ltr" style={{ textAlign: 'right' }}>{email}</a>
            </div>
          </div>
          <p className="pt-6 text-xs text-[var(--muted)]">© {new Date().getFullYear()} {nameAr} ({nameEn}). جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </>
  );
}

function Col({ title, items, children }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="font-semibold mb-1">{title}</h3>
      {items.map(([h, l]) => (
        <a key={l} href={h} className="text-sm text-[var(--muted)] hover:text-[var(--green)]">{l}</a>
      ))}
      {children}
    </div>
  );
}
