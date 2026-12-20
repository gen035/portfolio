'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { siteConfig } from '@/config/site';
import { getPathname, usePathname } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { track } from '@/lib/analytics/track';
import './LanguageSwitcher.scss';

/**
 * EN/FR toggle. Keeps the current page (localized slug) and section (`#hash`); the choice persists
 * through the URL only (no locale cookie).
 */
export function LanguageSwitcher() {
  const t = useTranslations('language');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const select = (target: AppLocale) => {
    if (target === locale) return;
    track({ name: 'language_change', params: { from: locale, to: target } });
    // next-intl hrefs carry no hash, so the localized path is built here and the hash re-appended.
    router.replace(`${getPathname({ locale: target, href: pathname })}${window.location.hash}`);
  };

  return (
    <div role="group" aria-label={t('label')} className="language-switcher">
      {routing.locales.map((option) => (
        <button
          key={option}
          type="button"
          lang={siteConfig.htmlLang[option]}
          aria-pressed={option === locale}
          className="language-switcher__button"
          onClick={() => select(option)}
        >
          <span aria-hidden="true">{t(`${option}Short`)}</span>
          <span className="visually-hidden">{t(option)}</span>
        </button>
      ))}
    </div>
  );
}
