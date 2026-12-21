'use client';

import { useTranslations } from 'next-intl';
import type { AnchorHTMLAttributes } from 'react';
import type { AnalyticsEvent } from '@/lib/analytics/events';
import { track } from '@/lib/analytics/track';

type TrackedLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'> & {
  href: string;
  event?: AnalyticsEvent;
  /** Opens in a new tab and announces it to assistive technology. */
  external?: boolean;
};

/** Plain `<a>` that records a typed analytics event on click (no-op without consent). */
export function TrackedLink({
  href,
  event,
  external = false,
  onClick,
  children,
  ...anchor
}: TrackedLinkProps) {
  const t = useTranslations('accessibility');
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...anchor}
      onClick={(clickEvent) => {
        onClick?.(clickEvent);
        if (event) track(event);
      }}
    >
      {children}
      {external ? (
        // The separating space is hidden too: a visible one would show before following punctuation.
        <span className="visually-hidden"> {t('externalLink')}</span>
      ) : null}
    </a>
  );
}
