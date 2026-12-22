import type messages from '@/content/snapshot/messages.en.json';

/**
 * Registry of every cookie and storage item the site can set.
 * CLAUDE.md §9: update this file for every feature, dependency change or removal,
 * then update both cookie policies. The bilingual inventory is generated from it.
 */
export const COOKIE_CATEGORIES = ['necessary', 'functional', 'analytics', 'marketing'] as const;
export type CookieCategory = (typeof COOKIE_CATEGORIES)[number];

export const STORAGE_TYPES = ['cookie', 'localStorage', 'sessionStorage', 'indexedDB'] as const;
export type StorageType = (typeof STORAGE_TYPES)[number];

export type CookieDuration =
  | { kind: 'session' }
  | { kind: 'persistent'; months: number }
  /** localStorage without expiry: kept until the visitor clears site data. */
  | { kind: 'untilCleared' };

export interface CookieRegistryEntry {
  id: string;
  /** Exact name, or prefix when `match === 'prefix'`. */
  name: string;
  match: 'exact' | 'prefix';
  provider: string;
  category: CookieCategory;
  storageType: StorageType;
  purposeKey: `cookies.purposes.${keyof (typeof messages)['cookies']['purposes'] & string}`;
  duration: CookieDuration;
  domain: 'first-party';
  requiresConsent: boolean;
  thirdParty: boolean;
  documentationUrl?: string;
}

export const cookieRegistry = [
  {
    id: 'consent-preferences',
    name: 'gpm-consent',
    match: 'exact',
    provider: 'gen-migneron.com',
    category: 'necessary',
    storageType: 'localStorage',
    purposeKey: 'cookies.purposes.consent',
    duration: { kind: 'persistent', months: 12 },
    domain: 'first-party',
    requiresConsent: false,
    thirdParty: false,
  },
  {
    id: 'theme-preference',
    name: 'gpm-theme',
    match: 'exact',
    provider: 'gen-migneron.com',
    category: 'necessary',
    storageType: 'localStorage',
    purposeKey: 'cookies.purposes.theme',
    duration: { kind: 'untilCleared' },
    domain: 'first-party',
    requiresConsent: false,
    thirdParty: false,
  },
  {
    id: 'draft-mode',
    name: '__prerender_bypass',
    match: 'exact',
    provider: 'Vercel (Next.js)',
    category: 'necessary',
    storageType: 'cookie',
    purposeKey: 'cookies.purposes.draftMode',
    duration: { kind: 'session' },
    domain: 'first-party',
    requiresConsent: false,
    thirdParty: false,
    documentationUrl: 'https://nextjs.org/docs/app/guides/draft-mode',
  },
  {
    id: 'ga-client',
    name: '_ga',
    match: 'exact',
    provider: 'Google',
    category: 'analytics',
    storageType: 'cookie',
    purposeKey: 'cookies.purposes.gaClient',
    duration: { kind: 'persistent', months: 24 },
    domain: 'first-party',
    requiresConsent: true,
    thirdParty: true,
    documentationUrl: 'https://support.google.com/analytics/answer/11397207',
  },
  {
    id: 'ga-session',
    name: '_ga_',
    match: 'prefix',
    provider: 'Google',
    category: 'analytics',
    storageType: 'cookie',
    purposeKey: 'cookies.purposes.gaSession',
    duration: { kind: 'persistent', months: 24 },
    domain: 'first-party',
    requiresConsent: true,
    thirdParty: true,
    documentationUrl: 'https://support.google.com/analytics/answer/11397207',
  },
] as const satisfies readonly CookieRegistryEntry[];

/**
 * Categories and storage types actually registered. UI copy (`cookies.categories.*`,
 * `cookies.storageTypes.*`) is typed against these, so registering a new one without
 * bilingual copy fails type checking.
 */
export type RegisteredCategory = (typeof cookieRegistry)[number]['category'];
export type RegisteredStorageType = (typeof cookieRegistry)[number]['storageType'];

/** Categories with at least one registry entry, in display order. */
export const usedCookieCategories: readonly RegisteredCategory[] = COOKIE_CATEGORIES.filter(
  (category): category is RegisteredCategory =>
    cookieRegistry.some((entry) => entry.category === category),
);
