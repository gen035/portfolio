'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ContactSource, ContactTopic } from '@/lib/analytics/events';
import { track } from '@/lib/analytics/track';

export interface ContactRequest {
  topic?: ContactTopic;
  /** Prefilled message (e.g. "Ask about this photo"). */
  message?: string;
  source: ContactSource;
}

/** An open request; `id` changes on every opening so the form starts fresh. */
export type OpenContactRequest = Omit<ContactRequest, 'source'> & { id: number };

interface ContactDialogContextValue {
  request: OpenContactRequest | null;
  openContact: (request: ContactRequest) => void;
  closeContact: () => void;
}

const ContactDialogContext = createContext<ContactDialogContextValue | null>(null);

export function ContactDialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<OpenContactRequest | null>(null);
  const openings = useRef(0);

  const openContact = useCallback(({ source, ...rest }: ContactRequest) => {
    track({ name: 'contact_open', params: { source } });
    openings.current += 1;
    setRequest({ ...rest, id: openings.current });
  }, []);
  const closeContact = useCallback(() => setRequest(null), []);

  const value = useMemo(
    () => ({ request, openContact, closeContact }),
    [request, openContact, closeContact],
  );
  return <ContactDialogContext.Provider value={value}>{children}</ContactDialogContext.Provider>;
}

export function useContactDialog(): ContactDialogContextValue {
  const context = useContext(ContactDialogContext);
  if (!context) throw new Error('useContactDialog must be used within ContactDialogProvider');
  return context;
}
