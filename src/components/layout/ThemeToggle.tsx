'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Icon } from '@/components/ui/Icon';
import { SYSTEM_DARK_QUERY } from '@/config/theme';
import { activeTheme, applyTheme, readStoredTheme, storeTheme } from '@/lib/theme/theme';
import './ThemeToggle.scss';

/**
 * Light/dark switch. The visible icon and the accessible name are chosen by CSS from
 * `<html data-theme>`, so they are correct before hydration. While nothing is saved,
 * system colour-scheme changes are followed live.
 */
export function ThemeToggle() {
  const t = useTranslations('theme');

  useEffect(() => {
    const query = window.matchMedia(SYSTEM_DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() === null) applyTheme(event.matches ? 'dark' : 'light');
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next = activeTheme() === 'dark' ? 'light' : 'dark';
    storeTheme(next);
    applyTheme(next);
  };

  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <Icon name="moon" className="theme-toggle__icon theme-toggle__icon--moon" />
      <Icon name="sun" className="theme-toggle__icon theme-toggle__icon--sun" />
      <span className="visually-hidden theme-toggle__label theme-toggle__label--to-dark">
        {t('switchToDark')}
      </span>
      <span className="visually-hidden theme-toggle__label theme-toggle__label--to-light">
        {t('switchToLight')}
      </span>
    </button>
  );
}
