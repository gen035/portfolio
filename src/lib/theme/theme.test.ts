import { afterEach, describe, expect, it, vi } from 'vitest';
import { readStoredTheme, storeTheme, themeInitScript } from './theme';

function stubSystem(dark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: dark && query === '(prefers-color-scheme: dark)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function runInitScript() {
  new Function(themeInitScript)();
  return document.documentElement.getAttribute('data-theme');
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('themeInitScript', () => {
  it('follows a dark system setting when nothing is stored', () => {
    stubSystem(true);
    expect(runInitScript()).toBe('dark');
  });

  it('prefers the stored choice over the system setting', () => {
    stubSystem(true);
    localStorage.setItem('gpm-theme', 'light');
    expect(runInitScript()).toBe('light');
  });

  it('ignores an invalid stored value', () => {
    stubSystem(false);
    localStorage.setItem('gpm-theme', 'bogus');
    expect(runInitScript()).toBe('light');
  });

  it('falls back to the system setting when storage is blocked', () => {
    stubSystem(true);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(runInitScript()).toBe('dark');
    expect(readStoredTheme()).toBeNull();
  });
});

describe('storeTheme', () => {
  it('round-trips through readStoredTheme', () => {
    storeTheme('dark');
    expect(readStoredTheme()).toBe('dark');
  });

  it('keeps working when storage writes are blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => storeTheme('dark')).not.toThrow();
    expect(readStoredTheme()).toBeNull();
  });
});
