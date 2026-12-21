import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';

export function useTranslation() {
  const { props } = usePage();
  const locale = props.locale === 'en' ? 'en' : 'ar';
  const dir = props.dir === 'ltr' || locale === 'en' ? 'ltr' : 'rtl';
  const translations = props.translations || {};

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = dir;
    }
  }, [locale, dir]);

  const t = (key, fallback = null) => {
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      return translations[key];
    }
    return fallback ?? key;
  };

  return {
    t,
    locale,
    dir,
    isRtl: dir === 'rtl',
    isEn: locale === 'en',
  };
}
