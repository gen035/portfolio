'use client';

import { useTranslations } from 'next-intl';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { isAnalyticsEnabled } from '@/lib/analytics/enabled';
import { cleanupCategory } from '@/lib/consent/cleanup';
import {
  clearLegacyConsent,
  getConsentSnapshot,
  parseConsent,
  subscribeConsent,
  writeConsent,
  type ConsentCategories,
} from '@/lib/consent/storage';

/** `unknown` until the client has read storage, so nothing consent-dependent renders on the server. */
export type ConsentStatus = 'unknown' | 'required' | 'decided';

export interface ConsentContextValue {
  status: ConsentStatus;
  analytics: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  save: (categories: ConsentCategories) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  preferencesOpen: boolean;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

/** Without this copy no fair choice can be offered, so optional consent fails closed. */
const REQUIRED_COPY = ['acceptAll', 'rejectAll', 'bannerBody'] as const;

const getServerSnapshot = () => undefined;

export function ConsentProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('cookies');
  const consentAvailable =
    isAnalyticsEnabled() && REQUIRED_COPY.every((key) => t.has(key) && t(key).trim() !== '');
  const raw = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerSnapshot);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    clearLegacyConsent();
  }, []);

  const { status, analytics } = useMemo((): Pick<ConsentContextValue, 'status' | 'analytics'> => {
    if (raw === undefined) return { status: 'unknown', analytics: false };
    if (!consentAvailable) return { status: 'decided', analytics: false };
    const record = parseConsent(raw);
    return record
      ? { status: 'decided', analytics: record.categories.analytics }
      : { status: 'required', analytics: false };
  }, [raw, consentAvailable]);

  const save = useCallback((categories: ConsentCategories) => {
    writeConsent(categories);
    // Also clears optional storage left behind by an earlier grant or the legacy site.
    if (!categories.analytics) cleanupCategory('analytics');
  }, []);

  const value = useMemo(
    (): ConsentContextValue => ({
      status,
      analytics,
      acceptAll: () => save({ analytics: true }),
      rejectAll: () => save({ analytics: false }),
      save,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      preferencesOpen,
    }),
    [status, analytics, save, preferencesOpen],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  const context = useContext(ConsentContext);
  if (!context) throw new Error('useConsent must be used within ConsentProvider');
  return context;
}
