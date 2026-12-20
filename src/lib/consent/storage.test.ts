import { afterEach, describe, expect, it } from 'vitest';
import { CONSENT_STORAGE_KEY, COOKIE_POLICY_VERSION } from '@/config/consent';
import { clearLegacyConsent, readConsent, writeConsent } from './storage';

const NOW = new Date('2027-01-15T12:00:00.000Z');

function store(record: unknown) {
  localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
}

const valid = {
  version: 1,
  decidedAt: '2027-01-01T00:00:00.000Z',
  expiresAt: '2028-01-01T00:00:00.000Z',
  categories: { analytics: true },
};

afterEach(() => localStorage.clear());

describe('readConsent', () => {
  it('returns null without a record', () => {
    expect(readConsent(NOW)).toBeNull();
  });

  it('returns a valid, current record', () => {
    store(valid);
    expect(readConsent(NOW)).toEqual(valid);
  });

  it.each([
    ['malformed JSON', '{'],
    ['wrong shape', JSON.stringify({ ...valid, categories: { analytics: 'yes' } })],
    ['older version', JSON.stringify({ ...valid, version: 0 })],
    ['expired', JSON.stringify({ ...valid, expiresAt: '2027-01-15T11:59:59.000Z' })],
  ])('returns null for %s', (_label, raw) => {
    localStorage.setItem(CONSENT_STORAGE_KEY, raw);
    expect(readConsent(NOW)).toBeNull();
  });
});

describe('writeConsent', () => {
  it('persists a versioned record that expires after 365 days', () => {
    writeConsent({ analytics: false }, NOW);
    expect(JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')).toEqual({
      version: 1,
      decidedAt: '2027-01-15T12:00:00.000Z',
      expiresAt: '2028-01-15T12:00:00.000Z',
      categories: { analytics: false },
      cookiePolicyVersion: COOKIE_POLICY_VERSION,
    });
    expect(readConsent(NOW)?.categories.analytics).toBe(false);
  });
});

describe('clearLegacyConsent', () => {
  it('removes the legacy key and keeps the current record', () => {
    localStorage.setItem('cookie-consent', 'accepted');
    store(valid);
    clearLegacyConsent();
    expect(localStorage.getItem('cookie-consent')).toBeNull();
    expect(readConsent(NOW)).toEqual(valid);
  });
});
