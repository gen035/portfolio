import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as EnvModule from '@/config/env';
import type { ClientEnv } from '@/config/env';

const ID = 'G-TEST000000';

const env = vi.hoisted(
  (): Pick<ClientEnv, 'NEXT_PUBLIC_ENABLE_ANALYTICS' | 'NEXT_PUBLIC_GA_MEASUREMENT_ID'> => ({
    NEXT_PUBLIC_ENABLE_ANALYTICS: 'true',
    NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST000000',
  }),
);
vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return { ...actual, clientEnv: Object.assign(env, { ...actual.clientEnv, ...env }) };
});

/** Fresh module state (configured ID, active flag) per test. */
async function load() {
  vi.resetModules();
  const gtag = await import('./gtag');
  const { track } = await import('./track');
  return { ...gtag, track };
}

const entries = () =>
  (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));

beforeEach(() => {
  env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
});

afterEach(() => {
  delete window.dataLayer;
  delete window.gtag;
  Reflect.deleteProperty(window, `ga-disable-${ID}`);
});

const event = { name: 'contact_open', params: { source: 'section' } } as const;

describe('analytics tracking', () => {
  it('sends nothing and creates no dataLayer before consent', async () => {
    const { track } = await load();
    track(event);
    expect(window.dataLayer).toBeUndefined();
    expect(window.gtag).toBeUndefined();
  });

  it('defaults every Consent Mode purpose to denied, then grants analytics only', async () => {
    const { initGtag } = await load();
    initGtag(ID);
    expect(entries().slice(0, 2)).toEqual([
      [
        'consent',
        'default',
        {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied',
        },
      ],
      ['consent', 'update', { analytics_storage: 'granted' }],
    ]);
    expect(entries()).toContainEqual(['config', ID, { send_page_view: false }]);
  });

  it('pushes exactly [event, name, params] after opt-in', async () => {
    const { initGtag, track } = await load();
    initGtag(ID);
    track(event);
    expect(entries().at(-1)).toEqual(['event', 'contact_open', { source: 'section' }]);
  });

  it('stops collection on withdrawal and resumes on re-grant', async () => {
    const { initGtag, revokeGtag, track } = await load();
    initGtag(ID);
    revokeGtag(ID);
    expect(Reflect.get(window, `ga-disable-${ID}`)).toBe(true);
    expect(entries().at(-1)).toEqual(['consent', 'update', { analytics_storage: 'denied' }]);

    const before = entries().length;
    track(event);
    expect(entries()).toHaveLength(before);

    initGtag(ID);
    expect(Reflect.has(window, `ga-disable-${ID}`)).toBe(false);
    expect(entries().filter(([command]) => command === 'config')).toHaveLength(1);
  });

  it('sends nothing when analytics is disabled by configuration', async () => {
    env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'false';
    const { initGtag, track } = await load();
    initGtag(ID);
    const before = entries().length;
    track(event);
    expect(entries()).toHaveLength(before);
  });
});
