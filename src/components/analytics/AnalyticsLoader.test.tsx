import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as EnvModule from '@/config/env';
import { CONSENT_STORAGE_KEY } from '@/config/consent';
import { renderWithIntl } from '@/test/render';
import { ConsentProvider } from '../consent/ConsentProvider';
import { TrackedLink } from '../ui/TrackedLink';
import { AnalyticsLoader } from './AnalyticsLoader';
import { AnalyticsPageViews } from './AnalyticsPageViews';

const ID = 'G-TEST000000';
const navigation = vi.hoisted(() => ({ pathname: '/en' }));

vi.mock('@/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof EnvModule>();
  return {
    ...actual,
    clientEnv: {
      ...actual.clientEnv,
      NEXT_PUBLIC_ENABLE_ANALYTICS: 'true',
      NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-TEST000000',
    },
  };
});
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));
vi.mock('next/script', () => ({
  default: ({ src }: { src: string }) => <script data-testid="gtag-script" data-src={src} />,
}));

function grant(analytics: boolean) {
  localStorage.setItem(
    CONSENT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      decidedAt: '2027-01-01T00:00:00.000Z',
      expiresAt: '2099-01-01T00:00:00.000Z',
      categories: { analytics },
    }),
  );
}

function tree() {
  return (
    <ConsentProvider>
      <AnalyticsLoader />
      <AnalyticsPageViews />
      <TrackedLink
        href="https://github.com/gen035"
        external
        event={{ name: 'outbound_click', params: { destination: 'github', placement: 'footer' } }}
      >
        GitHub
      </TrackedLink>
    </ConsentProvider>
  );
}

const pageViews = () =>
  (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter(([command, name]) => command === 'event' && name === 'page_view');

afterEach(() => {
  localStorage.clear();
  delete window.dataLayer;
  delete window.gtag;
  Reflect.deleteProperty(window, `ga-disable-${ID}`);
  navigation.pathname = '/en';
});

describe('analytics components', () => {
  it('render no script and create no dataLayer before a decision', async () => {
    renderWithIntl(tree());
    await userEvent.click(screen.getByRole('link', { name: /GitHub/ }));
    expect(screen.queryByTestId('gtag-script')).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it('render nothing after rejection', () => {
    grant(false);
    renderWithIntl(tree());
    expect(screen.queryByTestId('gtag-script')).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it('load gtag and send one page_view per pathname after opt-in', () => {
    grant(true);
    const { rerender } = renderWithIntl(tree());
    expect(screen.getByTestId('gtag-script')).toHaveAttribute(
      'data-src',
      `https://www.googletagmanager.com/gtag/js?id=${ID}`,
    );
    expect(pageViews()).toHaveLength(1);
    expect(pageViews()[0]?.[2]).toMatchObject({ language: 'en' });

    rerender(tree());
    expect(pageViews()).toHaveLength(1);

    navigation.pathname = '/en/privacy-policy';
    rerender(tree());
    expect(pageViews()).toHaveLength(2);
  });

  it('marks external links and tracks the click after opt-in', async () => {
    grant(true);
    renderWithIntl(tree());
    const link = screen.getByRole('link', { name: /^GitHub/ });
    expect(link).toHaveTextContent(/^GitHub \(opens in a new tab\)$/);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    link.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(link);
    expect(Array.from((window.dataLayer ?? []).at(-1) as ArrayLike<unknown>)).toEqual([
      'event',
      'outbound_click',
      { destination: 'github', placement: 'footer' },
    ]);
  });
});
