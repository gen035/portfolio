'use client';

import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useEffect, useRef } from 'react';
import { useConsent } from '@/components/consent/ConsentProvider';
import { trackPageView } from '@/lib/analytics/track';

/** One page_view per pathname (App Router navigations); GA's history tracking stays off. */
export function AnalyticsPageViews() {
  const pathname = usePathname();
  const locale = useLocale();
  const { analytics } = useConsent();
  const lastPathname = useRef<string | null>(null);

  useEffect(() => {
    if (!analytics) {
      lastPathname.current = null;
      return;
    }
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    trackPageView({
      page_location: window.location.href,
      page_title: document.title,
      language: locale,
    });
  }, [analytics, pathname, locale]);

  return null;
}
