'use client';

import type { MouseEvent, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import type { ContactSource, ContactTopic } from '@/lib/analytics/events';
import { useContactDialog } from './ContactDialogProvider';

/**
 * Real link to the localized `/contact` page (works without JavaScript); with JavaScript a plain
 * click opens the drawer instead. Modified clicks keep the browser default (new tab, etc.).
 */
export function ContactTrigger({
  source,
  topic,
  className,
  children,
}: {
  source: ContactSource;
  topic?: ContactTopic;
  className?: string;
  children: ReactNode;
}) {
  const { openContact } = useContactDialog();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    openContact({ source, topic });
  };
  return (
    <Link href="/contact" className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
