import {
  CONSENT_MAX_AGE_DAYS,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  COOKIE_POLICY_VERSION,
  LEGACY_CONSENT_KEYS,
  type ConsentRecord,
} from '@/config/consent';

const DAY_MS = 86_400_000;

/** UTC ISO 8601 as written by `Date#toISOString`. */
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

/** Shape check without zod, which would add ~20 KB gzipped to every page for this record. */
function isConsentRecord(value: unknown): value is ConsentRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  const categories = record.categories as Record<string, unknown> | null | undefined;
  return (
    Number.isInteger(record.version) &&
    typeof record.decidedAt === 'string' &&
    ISO_DATETIME.test(record.decidedAt) &&
    typeof record.expiresAt === 'string' &&
    ISO_DATETIME.test(record.expiresAt) &&
    typeof categories === 'object' &&
    categories !== null &&
    typeof categories.analytics === 'boolean' &&
    (record.cookiePolicyVersion === undefined || typeof record.cookiePolicyVersion === 'string')
  );
}

export type ConsentCategories = ConsentRecord['categories'];

const listeners = new Set<() => void>();
/** A decision that could not be persisted (storage blocked); kept for this page life only. */
let unpersistedRaw: string | null = null;

/** Storage access throws when blocked (Safari private mode, disabled site data). */
function getLocalStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function notify(): void {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent): void {
  if (event.key === null || event.key === CONSENT_STORAGE_KEY) notify();
}

/** Subscribes to consent changes in this tab and others (useSyncExternalStore contract). */
export function subscribeConsent(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

/** Raw stored record, or null when absent or unreadable. Stable between changes. */
export function getConsentSnapshot(): string | null {
  try {
    const raw = getLocalStorage()?.getItem(CONSENT_STORAGE_KEY);
    if (raw != null) return raw;
  } catch {
    // Blocked storage: fall through to the in-memory decision.
  }
  return unpersistedRaw;
}

/** Validates a raw record; null when invalid, outdated or expired (a decision is required). */
export function parseConsent(raw: string | null, now: Date = new Date()): ConsentRecord | null {
  if (raw === null) return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isConsentRecord(json)) return null;
  if (json.version < CONSENT_VERSION) return null;
  if (Date.parse(json.expiresAt) <= now.getTime()) return null;
  return {
    version: json.version,
    decidedAt: json.decidedAt,
    expiresAt: json.expiresAt,
    categories: { analytics: json.categories.analytics },
    cookiePolicyVersion: json.cookiePolicyVersion,
  };
}

export function readConsent(now: Date = new Date()): ConsentRecord | null {
  return parseConsent(getConsentSnapshot(), now);
}

export function writeConsent(categories: ConsentCategories, now: Date = new Date()): ConsentRecord {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    decidedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + CONSENT_MAX_AGE_DAYS * DAY_MS).toISOString(),
    categories: { ...categories },
    cookiePolicyVersion: COOKIE_POLICY_VERSION,
  };
  const raw = JSON.stringify(record);
  try {
    const storage = getLocalStorage();
    if (!storage) throw new Error('storage unavailable');
    storage.setItem(CONSENT_STORAGE_KEY, raw);
    unpersistedRaw = null;
  } catch {
    unpersistedRaw = raw;
  }
  notify();
  return record;
}

/** Removes the legacy site's consent keys; their value is treated as "no decision". */
export function clearLegacyConsent(): void {
  const storage = getLocalStorage();
  if (!storage) return;
  for (const key of LEGACY_CONSENT_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
      return;
    }
  }
}
