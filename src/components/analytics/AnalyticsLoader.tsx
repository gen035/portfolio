'use client';

import Script from 'next/script';
import { useLayoutEffect } from 'react';
import { useConsent } from '@/components/consent/ConsentProvider';
import { getMeasurementId } from '@/lib/analytics/enabled';
import { initGtag, revokeGtag } from '@/lib/analytics/gtag';

/** Loads gtag.js only after analytics opt-in; before that no script, dataLayer or request exists. */
export function AnalyticsLoader() {
  const { analytics } = useConsent();
  const id = getMeasurementId();

  // Layout effect: gtag is configured before any passive effect (page views, events) runs.
  useLayoutEffect(() => {
    if (!id) return;
    if (analytics) initGtag(id);
    else revokeGtag(id);
  }, [analytics, id]);

  if (!id || !analytics) return null;
  return (
    <Script
      id="gtag-js"
      src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
      strategy="afterInteractive"
    />
  );
}
