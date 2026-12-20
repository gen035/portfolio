'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { buttonClassName } from '@/components/ui/Button';
import { textLinkClassName } from '@/components/ui/TextLink';
import { Link } from '@/i18n/navigation';
import { useConsent } from './ConsentProvider';
import './CookieBanner.scss';

/**
 * Non-modal bottom banner shown only while a decision is required. Accept, reject and choose
 * share one visual style so neither option is favoured.
 */
export function CookieBanner() {
  const t = useTranslations();
  const { status, acceptAll, rejectAll, openPreferences } = useConsent();
  const titleId = useId();
  if (status !== 'required') return null;

  const action = buttonClassName({ variant: 'line', size: 'compact' });
  return (
    <section className="cookie-banner" aria-labelledby={titleId}>
      <div className="cookie-banner__inner">
        <h2 id={titleId} className="cookie-banner__title meta">
          {t('cookies.bannerTitle')}
        </h2>
        <p className="cookie-banner__body">{t('cookies.bannerBody')}</p>
        <p className="cookie-banner__links">
          <Link className={textLinkClassName()} href="/privacy-policy">
            {t('footer.privacyPolicy')}
          </Link>
          <Link className={textLinkClassName()} href="/cookie-policy">
            {t('footer.cookiePolicy')}
          </Link>
        </p>
        <div className="cookie-banner__actions">
          <button type="button" className={action} onClick={acceptAll}>
            {t('cookies.acceptAll')}
          </button>
          <button type="button" className={action} onClick={rejectAll}>
            {t('cookies.rejectAll')}
          </button>
          <button type="button" className={action} onClick={openPreferences}>
            {t('cookies.customize')}
          </button>
        </div>
      </div>
    </section>
  );
}
