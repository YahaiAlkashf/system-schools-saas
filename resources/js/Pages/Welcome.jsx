import '../../css/landing.css';
import { Head } from '@inertiajs/react';
import LandingNavbar from '../Components/Landing/LandingNavbar';
import LandingHero from '../Components/Landing/LandingHero';
import LandingMetricsStrip from '../Components/Landing/LandingMetricsStrip';
import LandingStorySection from '../Components/Landing/LandingStorySection';
import LandingToolkitsDirectory from '../Components/Landing/LandingToolkitsDirectory';
import LandingComparison from '../Components/Landing/LandingComparison';
import LandingPricingSection from '../Components/Landing/LandingPricingSection';
import LandingGovernanceFaqFooter from '../Components/Landing/LandingGovernanceFaqFooter';

export default function Welcome({
  auth,
  canLogin = true,
  canRegister = true,
  plans = [],
  currentSubscription = null,
  landingConfig = {},
}) {
  const brand = landingConfig.brand || {};
  const contact = landingConfig.contact || {};
  const onboarding = landingConfig.onboarding || {};
  const fallbackPlans = landingConfig.fallback_plans || [];

  return (
    <>
      <Head title="مدراك (MIDRAK) — نظام التشغيل المدرسي المعياري للمدارس في المملكة" />

      <div
        dir="rtl"
        className="midrak-landing min-h-screen flex flex-col antialiased selection:bg-[#E6F0EC] selection:text-[#0F4C35]"
      >
        <LandingNavbar
          auth={auth}
          canLogin={canLogin}
          canRegister={canRegister}
          brand={brand}
        />

        <main className="flex-1">
          <LandingHero
            auth={auth}
            onboarding={onboarding}
            demoUrl={contact.demo_url}
          />

          <LandingMetricsStrip />

          <LandingStorySection />

          <LandingToolkitsDirectory demoSchoolName={brand.demo_school_name} />

          <LandingComparison />

          <LandingPricingSection
            auth={auth}
            plans={plans}
            currentSubscription={currentSubscription}
            fallbackPlans={fallbackPlans}
            onboarding={onboarding}
            contact={contact}
          />

          <LandingGovernanceFaqFooter
            auth={auth}
            brand={brand}
            contact={contact}
            onboarding={onboarding}
          />
        </main>
      </div>
    </>
  );
}
