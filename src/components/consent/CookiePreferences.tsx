'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { buttonClassName } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { usedCookieCategories } from '@/config/cookies';
import { useConsent } from './ConsentProvider';
import { CookieCategory } from './CookieCategory';
import './CookiePreferences.scss';

/** Granular choices in a modal panel; lists only categories present in the registry. */
export function CookiePreferences() {
  const { preferencesOpen, closePreferences } = useConsent();
  const t = useTranslations();
  const titleId = useId();
  return (
    <Dialog open={preferencesOpen} onClose={closePreferences} variant="panel" labelledBy={titleId}>
      {/* Remounted per opening so the switches start from the stored decision. */}
      {preferencesOpen ? (
        <PreferencesForm titleId={titleId} />
      ) : (
        <h2 id={titleId} className="visually-hidden">
          {t('cookies.preferencesTitle')}
        </h2>
      )}
    </Dialog>
  );
}

function PreferencesForm({ titleId }: { titleId: string }) {
  const t = useTranslations();
  const { analytics, available, save, closePreferences } = useConsent();
  const categories = available
    ? usedCookieCategories
    : usedCookieCategories.filter((category) => category === 'necessary');
  const [analyticsChoice, setAnalyticsChoice] = useState(analytics);

  return (
    <div className="cookie-preferences">
      <div className="cookie-preferences__top">
        <h2 id={titleId} className="cookie-preferences__title">
          {t('cookies.preferencesTitle')}
        </h2>
        <button
          type="button"
          className={buttonClassName({ variant: 'quiet', size: 'compact' })}
          onClick={closePreferences}
        >
          {t('common.close')}
        </button>
      </div>
      <p className="cookie-preferences__intro">{t('cookies.preferencesIntro')}</p>
      {categories.map((category) => (
        <CookieCategory
          key={category}
          category={category}
          checked={category === 'necessary' || analyticsChoice}
          onChange={setAnalyticsChoice}
        />
      ))}
      <div className="cookie-preferences__actions">
        <button
          type="button"
          className={buttonClassName({ variant: 'solid' })}
          onClick={() => {
            save({ analytics: analyticsChoice });
            closePreferences();
          }}
        >
          {t('cookies.save')}
        </button>
      </div>
    </div>
  );
}
