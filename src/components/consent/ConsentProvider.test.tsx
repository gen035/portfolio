import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as EnvModule from '@/config/env';
import type { ClientEnv } from '@/config/env';
import { CONSENT_STORAGE_KEY, COOKIE_POLICY_VERSION } from '@/config/consent';
import messagesEn from '@/content/snapshot/messages.en.json';
import { renderWithIntl } from '@/test/render';
import { ConsentProvider, useConsent } from './ConsentProvider';

const env = vi.hoisted(
  (): Pick<
    ClientEnv,
    'NEXT_PUBLIC_ENABLE_ANALYTICS' | 'NEXT_PUBLIC_GA_MEASUREMENT_ID' | 'NEXT_PUBLIC_VERCEL_ENV'
  > => ({
    NEXT_PUBLIC_ENABLE_ANALYTICS: 'true',
    NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST000000',
    NEXT_PUBLIC_VERCEL_ENV: undefined,
  }),
);
// Real env plus mutable analytics overrides (siteConfig still needs NEXT_PUBLIC_SITE_URL).
vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return { ...actual, clientEnv: Object.assign(env, { ...actual.clientEnv, ...env }) };
});

function Probe() {
  const consent = useConsent();
  return (
    <div>
      <output data-testid="status">{consent.status}</output>
      <output data-testid="analytics">{String(consent.analytics)}</output>
      <button onClick={consent.acceptAll}>accept</button>
      <button onClick={consent.rejectAll}>reject</button>
      <button onClick={() => consent.save({ analytics: true })}>save</button>
    </div>
  );
}

function renderProvider() {
  return renderWithIntl(
    <ConsentProvider>
      <Probe />
    </ConsentProvider>,
  );
}

const status = () => screen.getByTestId('status').textContent;
const analytics = () => screen.getByTestId('analytics').textContent;

function storeRecord(overrides: Record<string, unknown> = {}) {
  localStorage.setItem(
    CONSENT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      decidedAt: '2027-01-01T00:00:00.000Z',
      expiresAt: '2099-01-01T00:00:00.000Z',
      categories: { analytics: true },
      ...overrides,
    }),
  );
}

beforeEach(() => {
  env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
  env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST000000';
  env.NEXT_PUBLIC_VERCEL_ENV = undefined;
});

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; max-age=0; path=/`;
  }
});

describe('ConsentProvider', () => {
  it('requires a decision without a record', () => {
    renderProvider();
    expect(status()).toBe('required');
    expect(analytics()).toBe('false');
  });

  it('restores a stored decision', () => {
    storeRecord();
    renderProvider();
    expect(status()).toBe('decided');
    expect(analytics()).toBe('true');
  });

  it('requires a decision when the record expired', () => {
    storeRecord({ expiresAt: '2020-01-01T00:00:00.000Z' });
    renderProvider();
    expect(status()).toBe('required');
    expect(analytics()).toBe('false');
  });

  it('requires a decision when the record version is outdated', () => {
    storeRecord({ version: 0 });
    renderProvider();
    expect(status()).toBe('required');
  });

  it('removes the legacy consent key and treats it as no decision', () => {
    localStorage.setItem('cookie-consent', 'accepted');
    renderProvider();
    expect(localStorage.getItem('cookie-consent')).toBeNull();
    expect(status()).toBe('required');
  });

  it('is unknown during server rendering', () => {
    storeRecord();
    const html = renderToString(
      <NextIntlClientProvider locale="en" messages={messagesEn}>
        <ConsentProvider>
          <Probe />
        </ConsentProvider>
      </NextIntlClientProvider>,
    );
    expect(html).toContain('unknown');
  });

  it('records acceptance and rejection', async () => {
    const user = userEvent.setup();
    renderProvider();
    await user.click(screen.getByRole('button', { name: 'accept' }));
    expect(status()).toBe('decided');
    expect(analytics()).toBe('true');
    await user.click(screen.getByRole('button', { name: 'reject' }));
    expect(analytics()).toBe('false');
  });

  it('deletes analytics cookies when consent is withdrawn', async () => {
    const user = userEvent.setup();
    storeRecord();
    document.cookie = '_ga=GA1.1.123; path=/';
    document.cookie = '_ga_ABC=GS1.1.456; path=/';
    renderProvider();

    await user.click(screen.getByRole('button', { name: 'reject' }));

    expect(analytics()).toBe('false');
    expect(document.cookie).not.toContain('_ga');
  });

  it('saves a record expiring 365 days after the decision', () => {
    vi.useFakeTimers({ now: new Date('2027-01-15T12:00:00.000Z'), toFake: ['Date'] });
    renderProvider();
    act(() => screen.getByRole('button', { name: 'save' }).click());

    const stored: unknown = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null');
    expect(stored).toEqual({
      version: 1,
      decidedAt: '2027-01-15T12:00:00.000Z',
      expiresAt: '2028-01-15T12:00:00.000Z',
      categories: { analytics: true },
      cookiePolicyVersion: COOKIE_POLICY_VERSION,
    });
  });

  it.each([
    ['analytics flag off', () => (env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'false')],
    ['no measurement ID', () => (env.NEXT_PUBLIC_GA_MEASUREMENT_ID = undefined)],
    ['Vercel preview', () => (env.NEXT_PUBLIC_VERCEL_ENV = 'preview')],
  ])('needs no decision when analytics is disabled (%s)', (_label, disable) => {
    disable();
    storeRecord();
    renderProvider();
    expect(status()).toBe('decided');
    expect(analytics()).toBe('false');
  });

  it('fails closed when consent copy is unavailable', () => {
    storeRecord();
    const messages: AbstractIntlMessages = {
      ...messagesEn,
      cookies: { ...messagesEn.cookies, acceptAll: '' },
    };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <NextIntlClientProvider locale="en" messages={messages} getMessageFallback={() => ''}>
        {children}
      </NextIntlClientProvider>
    );
    render(
      <ConsentProvider>
        <Probe />
      </ConsentProvider>,
      { wrapper },
    );
    expect(status()).toBe('decided');
    expect(analytics()).toBe('false');
  });

  it('throws when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/ConsentProvider/);
  });
});
