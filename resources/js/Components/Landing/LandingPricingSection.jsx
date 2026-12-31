import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Reveal, Icon } from './fx';

const fmt = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });

function PlanCard({ p }) {
  return (
    <div
            className={`card h-full p-7 flex flex-col gap-6 ${p.featured ? '!border-[var(--green)] !border-2' : ''}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-xl font-bold">{p.name}</h3>
          {p.badge && (
            <span className={`text-[11px] font-semibold px-3 py-1 rounded-full ${p.badgeTone === 'brand' ? 'bg-[var(--green)] text-white' : p.badgeTone === 'sky' ? 'bg-sky-50 text-sky-800 border border-sky-200' : 'bg-[#F7EDD7] text-[#6B4A0E]'}`}>
              {p.badge}
            </span>
          )}
        </div>
        {p.subtitle && <p className="mt-1 text-sm text-[var(--muted)]">{p.subtitle}</p>}

        <div className="mt-6 flex items-baseline gap-2 flex-wrap">
          {p.custom ? (
            <span className="text-3xl font-bold">تسعير مخصص</span>
          ) : (
            <>
              <span className="text-5xl font-bold tabular-nums">{fmt(p.price)}</span>
              <span className="text-sm text-[var(--muted)]">{p.unit}</span>
            </>
          )}
        </div>
        {p.total && <div className="mt-1.5 text-xs text-[var(--muted)] tabular-nums">{p.total}</div>}
      </div>

      <div className="h-px bg-[var(--line)]" />

      <ul className="flex flex-col gap-3.5 text-sm flex-1">
        {p.features.map((f, i) => (
          <li key={i} className="flex items-start gap-3">
            <Icon name="check" size={18} className="text-[var(--green)] mt-0.5" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      {p.external ? (
        <a href={p.href} className={`btn w-full ${p.primary ? 'btn-primary' : 'btn-outline'}`}>{p.cta}</a>
      ) : (
        <Link href={p.href} className={`btn w-full ${p.primary ? 'btn-primary' : 'btn-outline'}`}>{p.cta}</Link>
      )}
    </div>
  );
}

export default function LandingPricingSection({
  auth,
  plans = [],
  currentSubscription = null,
  fallbackPlans = [],
  onboarding = {},
  contact = {},
}) {
  const [billing, setBilling] = useState('monthly');
  const annualDiscount = Number(onboarding.annual_discount_percent ?? 20);
  const trialDays = Number(onboarding.trial_days ?? 14);
  const hasDbPlans = Array.isArray(plans) && plans.length > 0;
  const hasActivePaidSub = Boolean(auth?.user && currentSubscription?.is_active && !currentSubscription?.is_trial && currentSubscription?.plan_id);
  const isExpiredSub = Boolean(auth?.user && currentSubscription?.is_expired);
  const subscribeHref = auth?.user ? '/subscribe' : '/register';
  const salesHref = contact.sales_url || `mailto:${contact.email || 'contact@midrak.sa'}`;
  const salesExternal = /^https?:|^mailto:/.test(salesHref);

  let cards;
  if (hasDbPlans) {
    cards = plans.map((plan) => {
      const featured = Boolean(plan.is_featured);
      const features = Array.isArray(plan.features) && plan.features.length > 0
        ? plan.features
        : [
            plan.toolkits_count > 0 ? `تفعيل ${plan.toolkits_count} حقيبة تنظيمية` : 'الحقائب التنظيمية المفعّلة للمدرسة',
            plan.max_students ? `حتى ${fmt(plan.max_students)} طالب` : 'عدد طلاب مرن حسب المدرسة',
            plan.ai_monthly_limit ? `${fmt(plan.ai_monthly_limit)} طلب ذكاء اصطناعي شهرياً` : 'دعم التقارير ونماذج A4 والختم الرسمي',
            plan.vat_enabled ? `السعر شامل ضريبة القيمة المضافة (${plan.vat_rate}%)` : 'فوترة إلكترونية وتفعيل سريع',
          ];
      const annual = plan.billing_cycle === 'annual' || plan.billing_cycle === 'yearly';
      const current = hasActivePaidSub && Number(currentSubscription?.plan_id) === Number(plan.id);
      const scheduled = hasActivePaidSub && Number(currentSubscription?.scheduled_plan_id) === Number(plan.id);
      const curPrice = Number(currentSubscription?.plan_price || 0);
      const upgrade = hasActivePaidSub && !current && Number(plan.price) > curPrice;
      const downgrade = hasActivePaidSub && !current && Number(plan.price) < curPrice;

      return {
        key: plan.id,
        name: plan.name,
        featured,
        current,
        badge: current ? 'الباقة الحالية ✓' : scheduled ? 'مجدولة للتجديد القادم' : featured ? 'الأكثر اعتماداً' : null,
        badgeTone: current ? 'brand' : scheduled ? 'sky' : 'gold',
        price: annual ? Math.round(plan.price / 12) : plan.price,
        unit: annual ? 'ر.س / شهرياً (يُدفع سنوياً)' : `ر.س / ${plan.billing_cycle_label || 'دورة الفوترة'}`,
        total: annual ? `الإجمالي السنوي: ${fmt(plan.price)} ر.س` : null,
        features,
        href: current ? '/dashboard' : auth?.user ? `/subscribe?plan=${plan.id}` : '/register',
        primary: featured || upgrade,
        cta: current ? 'الباقة الحالية — الذهاب للوحة التحكم'
          : scheduled ? 'إدارة التحويل المجدول'
          : upgrade ? 'ترقية إلى هذه الباقة'
          : downgrade ? 'جدولة التحويل لهذه الباقة'
          : isExpiredSub ? 'تجديد الاشتراك بهذه الباقة'
          : 'ابدأ الاشتراك الآن',
      };
    });
  } else {
    cards = fallbackPlans.map((plan) => {
      const monthly = Number(plan.monthly_price || 0);
      const discounted = Math.round(monthly * (1 - annualDiscount / 100));
      const isAnnual = billing === 'annual';
      return {
        key: plan.id,
        name: plan.name,
        subtitle: plan.subtitle,
        featured: Boolean(plan.is_featured),
        badge: plan.is_featured ? 'الأكثر اعتماداً' : null,
        badgeTone: 'gold',
        price: isAnnual ? discounted : monthly,
        unit: isAnnual ? 'ر.س / شهرياً (يُدفع سنوياً)' : 'ر.س / شهرياً',
        total: isAnnual ? `الإجمالي السنوي: ${fmt(discounted * 12)} ر.س` : null,
        features: plan.features || [],
        href: subscribeHref,
        primary: Boolean(plan.is_featured),
        cta: plan.is_featured ? 'احجز عرضاً للمدرسة' : 'ابدأ التجربة المجانية',
      };
    });
  }

  cards.push({
    key: 'enterprise',
    name: 'المؤسسات والمجموعات',
    subtitle: 'لمجموعات المدارس والشركات التعليمية متعددة الفروع',
    custom: true,
    features: [
      'لوحة قيادة مركزية لجميع المدارس والفروع',
      'مقارنة مؤشرات الأداء والاعتماد بين الفروع',
      'خيار قاعدة بيانات منفصلة مادياً وربط API مخصص',
      'مدير حساب وتدريب ميداني للكادر',
    ],
    href: salesHref,
    external: salesExternal,
    cta: 'تواصل مع فريق المبيعات',
  });

  return (
    <section id="pricing" className="py-20 lg:py-24 border-b border-[var(--line)]">
      <div className="max-w-6xl mx-auto px-5 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <span className="eyebrow">الباقات</span>
          <h2 className="h2 mt-2">تسعير واضح يناسب حجم مدرستك</h2>

          {!hasDbPlans && (
            <div className="mt-6 inline-flex gap-2" role="group" aria-label="دورة الفوترة">
              {[['monthly', 'شهري'], ['annual', `سنوي · وفّر ${annualDiscount}%`]].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBilling(k)}
                  className="tab px-5 py-2 text-sm font-medium"
                  aria-selected={billing === k}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {cards.map((c, i) => (
            <Reveal key={c.key} delay={i * 90}>
              <PlanCard p={c} />
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-[var(--muted)]">
          تشمل الباقات فترة تجريبية مجانية لمدة {trialDays} يوماً، وتُحتسب باقات رسائل واتساب حسب الاستهلاك الفعلي للمدرسة.
        </p>
      </div>
    </section>
  );
}
