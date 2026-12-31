import '../../css/landing.css';
import { useEffect } from 'react';
import { Head } from '@inertiajs/react';
import LandingNavbar from '../Components/Landing/LandingNavbar';
import LandingHero from '../Components/Landing/LandingHero';
import LandingFeatures from '../Components/Landing/LandingFeatures';
import LandingToolkitsDirectory from '../Components/Landing/LandingToolkitsDirectory';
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

  useEffect(() => {
    const root = document.querySelector('.mx');
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      root?.style.setProperty('--scroll', h > 0 ? (window.scrollY / h).toFixed(4) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <Head title="مدراك (MIDRAK) — نظام التشغيل المدرسي المعياري للمدارس في المملكة" />

      <div dir="rtl" className="mx min-h-screen flex flex-col antialiased">
        <div className="progress" aria-hidden="true" />
        <LandingNavbar auth={auth} canLogin={canLogin} canRegister={canRegister} brand={brand} />

        <main className="flex-1">
          <LandingHero auth={auth} onboarding={onboarding} demoUrl={contact.demo_url} />
          <LandingFeatures />
          <LandingToolkitsDirectory demoSchoolName={brand.demo_school_name} />
          <LandingPricingSection
            auth={auth}
            plans={plans}
            currentSubscription={currentSubscription}
            fallbackPlans={fallbackPlans}
            onboarding={onboarding}
            contact={contact}
          />
          <LandingGovernanceFaqFooter auth={auth} brand={brand} contact={contact} onboarding={onboarding} />
        </main>
      </div>
    </>
  );
}
