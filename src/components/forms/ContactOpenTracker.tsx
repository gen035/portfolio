'use client';

import { useEffect } from 'react';
import type { ContactSource } from '@/lib/analytics/events';
import { track } from '@/lib/analytics/track';

/** Records `contact_open` once when a page-level form (the /contact route) is shown. */
export function ContactOpenTracker({ source }: { source: ContactSource }) {
  useEffect(() => {
    track({ name: 'contact_open', params: { source } });
  }, [source]);
  return null;
}
