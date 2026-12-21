'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';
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
  const bannerRef = useRef<HTMLElement>(null);
  const visible = status === 'required';

  // Publish the banner height so page content (and focused elements) can scroll clear of it.
  useEffect(() => {
    const banner = bannerRef.current;
    if (!visible || !banner) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry?.borderBoxSize[0]?.blockSize ?? banner.offsetHeight;
      root.style.setProperty('--cookie-banner-height', `${height}px`);
    });
    observer.observe(banner);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--cookie-banner-height');
    };
  }, [visible]);

  if (!visible) return null;

  /** The clicked button disappears with the banner: continue from the main content. */
  const decide = (choice: () => void) => () => {
    choice();
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  const action = buttonClassName({ variant: 'line', size: 'compact' });
  return (
    <section ref={bannerRef} className="cookie-banner" aria-labelledby={titleId}>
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
          <button type="button" className={action} onClick={decide(acceptAll)}>
            {t('cookies.acceptAll')}
          </button>
          <button type="button" className={action} onClick={decide(rejectAll)}>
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
