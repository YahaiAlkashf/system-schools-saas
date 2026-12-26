import { useState } from 'react';
import { Link } from '@inertiajs/react';

function formatSar(amount) {
  return Number(amount || 0).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });
}

export default function LandingPricingSection({
  auth,
  plans = [],
  currentSubscription = null,
  fallbackPlans = [],
  onboarding = {},
  contact = {},
}) {
  const [billing, setBilling] = useState('monthly'); // 'monthly' | 'annual'
  const annualDiscount = Number(onboarding.annual_discount_percent ?? 20);
  const trialDays = Number(onboarding.trial_days ?? 14);
  const hasDbPlans = Array.isArray(plans) && plans.length > 0;
  const hasActivePaidSub = Boolean(
    auth?.user &&
      currentSubscription?.is_active &&
      !currentSubscription?.is_trial &&
      currentSubscription?.plan_id
  );
  const isExpiredSub = Boolean(auth?.user && currentSubscription?.is_expired);

  const subscribeHref = auth?.user ? '/subscribe' : '/register';
  const salesHref = contact.sales_url || `mailto:${contact.email || 'contact@midrak.sa'}`;
  const isExternalSales = /^https?:|^mailto:/.test(salesHref);

  return (
    <section id="pricing" className="py-20 lg:py-24 bg-white border-b border-[#DCE3DE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <span className="text-sm font-medium text-[#0F4C35]">باقات الاشتراك</span>
            <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-[#14211C] mt-2">
              تسعير واضح يتناسب مع حجم المدرسة واحتياجها
            </h2>
          </div>

          {/* Monthly / Annual toggle (shown for fallback plans when DB doesn't provide fixed cycles) */}
          {!hasDbPlans && (
            <div
              className="inline-flex items-center p-1 rounded-md bg-[#F7F8F5] border border-[#DCE3DE]"
              role="group"
              aria-label="دورة الفوترة"
            >
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={[
                  'px-4 py-2 rounded text-xs font-semibold border transition-colors cursor-pointer',
                  billing === 'monthly'
                    ? 'bg-white text-[#14211C] border-[#DCE3DE]'
                    : 'text-[#526059] border-transparent hover:text-[#14211C]',
                ].join(' ')}
              >
                اشتراك شهري
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={[
                  'px-4 py-2 rounded text-xs font-semibold border transition-colors cursor-pointer',
                  billing === 'annual'
                    ? 'bg-white text-[#14211C] border-[#DCE3DE]'
                    : 'text-[#526059] border-transparent hover:text-[#14211C]',
                ].join(' ')}
              >
                اشتراك سنوي (وفّر {annualDiscount}%)
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {hasDbPlans
            ? plans.map((plan) => {
                const isFeatured = Boolean(plan.is_featured);
                const planFeatures = Array.isArray(plan.features) && plan.features.length > 0
                  ? plan.features
                  : [
                      plan.toolkits_count > 0
                        ? `تفعيل ${plan.toolkits_count} حقيبة تنظيمية`
                        : 'الحقائب التنظيمية المفعّلة للمدرسة',
                      plan.max_students
                        ? `حتى ${formatSar(plan.max_students)} طالب`
                        : 'عدد طلاب مرن حسب المدرسة',
                      plan.ai_monthly_limit
                        ? `${formatSar(plan.ai_monthly_limit)} طلب ذكاء اصطناعي شهرياً`
                        : 'دعم التقارير ونماذج A4 والختم الرسمي',
                      plan.vat_enabled
                        ? `السعر شامل ضريبة القيمة المضافة (${plan.vat_rate}%)`
                        : 'فوترة إلكترونية وتفعيل سريع',
                    ];

                const isAnnualDb = plan.billing_cycle === 'annual' || plan.billing_cycle === 'yearly';
                const monthlyEquivalent = isAnnualDb ? Math.round(plan.price / 12) : null;
                const isCurrentPlan =
                  hasActivePaidSub && Number(currentSubscription?.plan_id) === Number(plan.id);
                const isScheduledPlan =
                  hasActivePaidSub && Number(currentSubscription?.scheduled_plan_id) === Number(plan.id);
                const isUpgrade =
                  hasActivePaidSub && !isCurrentPlan && Number(plan.price) > Number(currentSubscription?.plan_price || 0);
                const isDowngrade =
                  hasActivePaidSub && !isCurrentPlan && Number(plan.price) < Number(currentSubscription?.plan_price || 0);
                const planSubscribeHref = auth?.user ? `/subscribe?plan=${plan.id}` : '/register';

                return (
                  <article
                    key={plan.id}
                    className={[
                      'rounded-lg p-7 lg:p-8 flex flex-col justify-between gap-6 border',
                      isCurrentPlan
                        ? 'bg-emerald-50/40 border-[#0F4C35] border-2 ring-2 ring-[#0F4C35]/15'
                        : isFeatured
                          ? 'bg-white border-[#0F4C35] border-t-4'
                          : 'bg-[#F7F8F5] border-[#DCE3DE]',
                    ].join(' ')}
                  >
                    <div>
                      <header className="pb-6 border-b border-[#DCE3DE]">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3 className={`text-xl font-semibold ${isFeatured || isCurrentPlan ? 'text-[#0F4C35]' : 'text-[#14211C]'}`}>
                            {plan.name}
                          </h3>
                          {isCurrentPlan ? (
                            <span
                              role="status"
                              className="inline-flex items-center justify-center px-2.5 py-0.5 rounded bg-[#0F4C35] text-white text-xs font-bold"
                            >
                              الباقة الحالية ✓
                            </span>
                          ) : isScheduledPlan ? (
                            <span
                              role="status"
                              className="inline-flex items-center justify-center px-2.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-300 text-xs font-bold"
                            >
                              مجدولة للتجديد القادم
                            </span>
                          ) : isFeatured ? (
                            <span
                              role="status"
                              className="inline-flex items-center justify-center px-2.5 py-0.5 rounded bg-[#FBF5E8] text-[#5E4200] border border-[#B98B2E] text-xs font-medium"
                            >
                              الأكثر اعتماداً
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-5">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span
                              className={`text-4xl font-semibold tabular-nums ${
                                isFeatured ? 'text-[#0F4C35]' : 'text-[#14211C]'
                              }`}
                            >
                              {formatSar(isAnnualDb ? monthlyEquivalent : plan.price)}
                            </span>
                            <span className="text-sm text-[#526059]">
                              {isAnnualDb
                                ? 'ر.س / شهرياً (يُدفع سنوياً)'
                                : `ر.س / ${plan.billing_cycle_label || 'دورة الفوترة'}`}
                            </span>
                          </div>
                          {isAnnualDb && (
                            <div className="mt-1.5 text-xs font-medium text-[#526059] tabular-nums">
                              الإجمالي السنوي: {formatSar(plan.price)} ر.س
                            </div>
                          )}
                        </div>
                      </header>

                      <ul className="py-6 flex flex-col gap-3 text-sm text-[#14211C]">
                        {planFeatures.map((feat, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">
                              check
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <footer className="pt-4 border-t border-[#DCE3DE]">
                      {isCurrentPlan ? (
                        <Link
                          href="/dashboard"
                          className="w-full inline-flex items-center justify-center py-3 px-4 rounded-md text-sm font-bold border bg-[#EEF5F2] border-[#0F4C35] text-[#0F4C35] hover:bg-[#0F4C35] hover:text-white transition-colors"
                        >
                          الباقة الحالية — الذهاب للوحة التحكم
                        </Link>
                      ) : (
                        <Link
                          href={planSubscribeHref}
                          className={[
                            'w-full inline-flex items-center justify-center py-3 px-4 rounded-md text-sm font-semibold border transition-colors',
                            isFeatured || isUpgrade
                              ? 'bg-[#0F4C35] border-[#0F4C35] text-white hover:bg-[#14211C] hover:border-[#14211C]'
                              : 'bg-white border-[#DCE3DE] text-[#14211C] hover:border-[#0F4C35] hover:text-[#0F4C35]',
                          ].join(' ')}
                        >
                          {isScheduledPlan
                            ? 'إدارة التحويل المجدول'
                            : isUpgrade
                              ? 'ترقية إلى هذه الباقة'
                              : isDowngrade
                                ? 'جدولة التحويل لهذه الباقة'
                                : isExpiredSub
                                  ? 'تجديد الاشتراك بهذه الباقة'
                                  : 'ابدأ الاشتراك الآن'}
                        </Link>
                      )}
                    </footer>
                  </article>
                );
              })
            : fallbackPlans.map((plan) => {
                const isFeatured = Boolean(plan.is_featured);
                const monthlyPrice = Number(plan.monthly_price || 0);
                const discountedMonthly = Math.round(monthlyPrice * (1 - annualDiscount / 100));
                const annualTotal = discountedMonthly * 12;
                const displayPrice = billing === 'annual' ? discountedMonthly : monthlyPrice;

                return (
                  <article
                    key={plan.id}
                    className={[
                      'rounded-lg p-7 lg:p-8 flex flex-col justify-between gap-6 border',
                      isFeatured
                        ? 'bg-white border-[#0F4C35] border-t-4'
                        : 'bg-[#F7F8F5] border-[#DCE3DE]',
                    ].join(' ')}
                  >
                    <div>
                      <header className="pb-6 border-b border-[#DCE3DE]">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className={`text-xl font-semibold ${isFeatured ? 'text-[#0F4C35]' : 'text-[#14211C]'}`}>
                            {plan.name}
                          </h3>
                          {isFeatured && (
                            <span
                              role="status"
                              className="inline-flex items-center justify-center px-2.5 py-0.5 rounded bg-[#FBF5E8] text-[#5E4200] border border-[#B98B2E] text-xs font-medium"
                            >
                              الأكثر اعتماداً
                            </span>
                          )}
                        </div>
                        {plan.subtitle && (
                          <p className="text-sm text-[#526059] mt-1">{plan.subtitle}</p>
                        )}
                        <div className="mt-5">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span
                              className={`text-4xl font-semibold tabular-nums ${
                                isFeatured ? 'text-[#0F4C35]' : 'text-[#14211C]'
                              }`}
                            >
                              {formatSar(displayPrice)}
                            </span>
                            <span className="text-sm text-[#526059]">
                              {billing === 'annual'
                                ? 'ر.س / شهرياً (يُدفع سنوياً)'
                                : 'ر.س / شهرياً'}
                            </span>
                          </div>
                          {billing === 'annual' && (
                            <div className="mt-1.5 text-xs font-medium text-[#526059] tabular-nums">
                              الإجمالي السنوي: {formatSar(annualTotal)} ر.س
                            </div>
                          )}
                        </div>
                      </header>

                      <ul className="py-6 flex flex-col gap-3 text-sm text-[#14211C]">
                        {(plan.features || []).map((feat) => (
                          <li key={feat} className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">
                              check
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <footer className="pt-4 border-t border-[#DCE3DE]">
                      <Link
                        href={subscribeHref}
                        className={[
                          'w-full inline-flex items-center justify-center py-3 px-4 rounded-md text-sm font-semibold border transition-colors',
                          isFeatured
                            ? 'bg-[#0F4C35] border-[#0F4C35] text-white hover:bg-[#14211C] hover:border-[#14211C]'
                            : 'bg-white border-[#DCE3DE] text-[#14211C] hover:border-[#0F4C35] hover:text-[#0F4C35]',
                        ].join(' ')}
                      >
                        {isFeatured ? 'احجز عرضاً للمدرسة' : 'ابدأ التجربة المجانية'}
                      </Link>
                    </footer>
                  </article>
                );
              })}

          {/* Enterprise / Groups Card */}
          <article className="bg-[#F7F8F5] border border-[#DCE3DE] rounded-lg p-7 lg:p-8 flex flex-col justify-between gap-6">
            <div>
              <header className="pb-6 border-b border-[#DCE3DE]">
                <h3 className="text-xl font-semibold text-[#14211C]">المؤسسات والمجموعات</h3>
                <p className="text-sm text-[#526059] mt-1">
                  لمجموعات المدارس والشركات التعليمية متعددة الفروع
                </p>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold text-[#14211C]">تسعير مخصص</span>
                </div>
              </header>
              <ul className="py-6 flex flex-col gap-3 text-sm text-[#14211C]">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">check</span>
                  <span>لوحة قيادة مركزية لجميع المدارس والفروع</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">check</span>
                  <span>مقارنة مؤشرات الأداء والاعتماد بين الفروع</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">check</span>
                  <span>خيار قاعدة بيانات منفصلة مادياً وربط API مخصص</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#0F4C35] text-base shrink-0" aria-hidden="true">check</span>
                  <span>مدير حساب وتدريب ميداني للكادر</span>
                </li>
              </ul>
            </div>
            <footer className="pt-4 border-t border-[#DCE3DE]">
              {isExternalSales ? (
                <a
                  href={salesHref}
                  className="w-full inline-flex items-center justify-center py-3 px-4 rounded-md bg-white border border-[#DCE3DE] text-[#14211C] text-sm font-semibold hover:border-[#0F4C35] hover:text-[#0F4C35] transition-colors"
                >
                  تواصل مع فريق المبيعات
                </a>
              ) : (
                <Link
                  href={salesHref}
                  className="w-full inline-flex items-center justify-center py-3 px-4 rounded-md bg-white border border-[#DCE3DE] text-[#14211C] text-sm font-semibold hover:border-[#0F4C35] hover:text-[#0F4C35] transition-colors"
                >
                  تواصل مع فريق المبيعات
                </Link>
              )}
            </footer>
          </article>
        </div>

        <p className="mt-8 text-center text-sm text-[#526059]">
          تشمل الباقات فترة تجريبية مجانية لمدة {trialDays} يوماً، وتُحتسب باقات رسائل واتساب حسب الاستهلاك الفعلي للمدرسة.
        </p>
      </div>
    </section>
  );
}
