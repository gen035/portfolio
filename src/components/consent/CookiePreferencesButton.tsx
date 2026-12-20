'use client';

import { useTranslations } from 'next-intl';
import { buttonClassName } from '@/components/ui/Button';
import { useConsent } from './ConsentProvider';
import './CookiePreferencesButton.scss';

/** Reopens cookie preferences: a quiet text button in the footer, a pill on the cookie policy. */
export function CookiePreferencesButton({ variant }: { variant: 'footer' | 'page' }) {
  const t = useTranslations();
  const { openPreferences } = useConsent();
  return (
    <button
      type="button"
      className={
        variant === 'footer' ? 'cookie-preferences-button' : buttonClassName({ variant: 'line' })
      }
      onClick={openPreferences}
    >
      {variant === 'footer' ? t('footer.cookiePreferences') : t('cookies.manage')}
    </button>
  );
}
