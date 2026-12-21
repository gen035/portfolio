/** localStorage key holding the visitor's consent record. */
export const CONSENT_STORAGE_KEY = 'gpm-consent';

/**
 * Bump ONLY for material changes to purposes, collection or providers.
 * A bump re-prompts every visitor. Routine copy edits never bump it.
 */
export const CONSENT_VERSION = 1;

export const CONSENT_MAX_AGE_DAYS = 365;

/** Keys written by the legacy site; removed on first run and treated as "no decision". */
export const LEGACY_CONSENT_KEYS = ['cookie-consent'] as const;

/** Policy versions = publication date of each policy. They change independently of CONSENT_VERSION and do not re-prompt. */
export const PRIVACY_POLICY_VERSION = '2026-12-20';
export const COOKIE_POLICY_VERSION = '2026-12-20';

/** Optional consent categories actually in use. Add one only with a registry entry in cookies.ts. */
export const OPTIONAL_CONSENT_CATEGORIES = ['analytics'] as const;
export type OptionalConsentCategory = (typeof OPTIONAL_CONSENT_CATEGORIES)[number];

export interface ConsentRecord {
  version: number;
  decidedAt: string;
  expiresAt: string;
  categories: Record<OptionalConsentCategory, boolean>;
  /** COOKIE_POLICY_VERSION shown when the choice was made (accountability; never re-prompts). */
  cookiePolicyVersion?: string;
}
