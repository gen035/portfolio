import { afterEach, describe, expect, it } from 'vitest';
import type { CookieRegistryEntry } from '@/config/cookies';
import { cleanupCategory } from './cleanup';

function clearCookies() {
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; max-age=0; path=/`;
  }
}

afterEach(() => {
  clearCookies();
  localStorage.clear();
  sessionStorage.clear();
});

describe('cleanupCategory', () => {
  it('deletes exact and prefixed analytics cookies only', () => {
    document.cookie = '_ga=GA1.1.123; path=/';
    document.cookie = '_ga_ABC=GS1.1.456; path=/';
    document.cookie = '_gab=keep; path=/';
    document.cookie = 'theme=dark; path=/';

    cleanupCategory('analytics');

    expect(document.cookie).not.toMatch(/(^|; )_ga=/);
    expect(document.cookie).not.toMatch(/_ga_ABC=/);
    expect(document.cookie).toContain('_gab=keep');
    expect(document.cookie).toContain('theme=dark');
  });

  it('leaves other categories untouched', () => {
    localStorage.setItem('gpm-consent', '{}');
    document.cookie = '_ga=GA1.1.123; path=/';

    cleanupCategory('analytics');

    expect(localStorage.getItem('gpm-consent')).toBe('{}');
  });

  it('removes web storage entries by exact name and prefix', () => {
    const registry: CookieRegistryEntry[] = [
      {
        id: 'local',
        name: 'tracker',
        match: 'exact',
        provider: 'Test',
        category: 'analytics',
        storageType: 'localStorage',
        purposeKey: 'cookies.purposes.gaClient',
        duration: { kind: 'session' },
        domain: 'first-party',
        requiresConsent: true,
        thirdParty: true,
      },
      {
        id: 'session',
        name: 'trk_',
        match: 'prefix',
        provider: 'Test',
        category: 'analytics',
        storageType: 'sessionStorage',
        purposeKey: 'cookies.purposes.gaSession',
        duration: { kind: 'session' },
        domain: 'first-party',
        requiresConsent: true,
        thirdParty: true,
      },
    ];
    localStorage.setItem('tracker', '1');
    localStorage.setItem('tracker-keep', '1');
    sessionStorage.setItem('trk_a', '1');
    sessionStorage.setItem('trk_b', '1');
    sessionStorage.setItem('other', '1');

    cleanupCategory('analytics', registry);

    expect(localStorage.getItem('tracker')).toBeNull();
    expect(localStorage.getItem('tracker-keep')).toBe('1');
    expect(sessionStorage.length).toBe(1);
    expect(sessionStorage.getItem('other')).toBe('1');
  });
});
