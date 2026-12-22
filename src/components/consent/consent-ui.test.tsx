import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LegalPage } from '@/components/legal/LegalPage';
import type * as EnvModule from '@/config/env';
import { CONSENT_STORAGE_KEY } from '@/config/consent';
import siteFr from '@/content/snapshot/site.fr.json';
import { ContentSnapshotSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { ConsentProvider } from './ConsentProvider';
import { CookieBanner } from './CookieBanner';
import { CookieInventory } from './CookieInventory';
import { CookiePreferences } from './CookiePreferences';
import { CookiePreferencesButton } from './CookiePreferencesButton';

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

afterEach(() => localStorage.clear());

function renderConsent() {
  return renderWithIntl(
    <ConsentProvider>
      <CookieBanner />
      <CookiePreferences />
      <CookiePreferencesButton variant="footer" />
    </ConsentProvider>,
  );
}

const storedAnalytics = () =>
  JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null')?.categories?.analytics;

describe('CookieBanner', () => {
  it('gives accept and reject the same prominence and hides after a decision', async () => {
    renderConsent();
    const banner = screen.getByRole('region', { name: 'Cookies' });
    const accept = within(banner).getByRole('button', { name: 'Accept all' });
    const reject = within(banner).getByRole('button', { name: 'Reject all' });
    expect(accept.className).toBe(reject.className);

    await userEvent.click(reject);
    expect(screen.queryByRole('region', { name: 'Cookies' })).toBeNull();
    expect(storedAnalytics()).toBe(false);
  });
});

describe('CookiePreferences', () => {
  it('exposes an analytics switch and saves the granular choice', async () => {
    const user = userEvent.setup();
    renderConsent();
    await user.click(screen.getByRole('button', { name: 'Cookie preferences' }));

    const dialog = screen.getByRole('dialog', { name: 'Cookie preferences' });
    const analytics = within(dialog).getByRole('switch', { name: 'Analytics' });
    expect(analytics).toHaveAttribute('aria-checked', 'false');
    expect(within(dialog).getByText('Always on')).toBeInTheDocument();
    expect(within(dialog).queryByText(/Functional|Marketing/)).toBeNull();

    await user.click(analytics);
    expect(analytics).toHaveAttribute('aria-checked', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'Save choices' }));
    expect(storedAnalytics()).toBe(true);
    expect(dialog).not.toHaveAttribute('open');
  });
});

describe('CookieInventory', () => {
  it.each([
    ['en', '24 months', 'Strictly necessary', 'Until you clear your browser data'],
    [
      'fr',
      '24 mois',
      'Strictement nécessaires',
      'Jusqu’à ce que vous effaciez les données de votre navigateur',
    ],
  ] as const)('lists registered storage only (%s)', (locale, duration, necessary, untilCleared) => {
    renderWithIntl(<CookieInventory />, { locale });
    const themeRow = screen.getByText('gpm-theme').closest('tr');
    expect(themeRow).not.toBeNull();
    expect(within(themeRow as HTMLElement).getByText(untilCleared)).toBeInTheDocument();
    const gaRow = screen.getByText('_ga').closest('tr');
    expect(gaRow).not.toBeNull();
    expect(within(gaRow as HTMLElement).getByText(duration)).toBeInTheDocument();
    expect(screen.getByText('_ga_*')).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: necessary })).toBeInTheDocument();
    expect(screen.queryByText(/Functional|Fonctionnels|Marketing/)).toBeNull();
  });
});

describe('LegalPage', () => {
  it('formats calendar dates in French without shifting the day', () => {
    const page = ContentSnapshotSchema.parse(siteFr).legal.cookie;
    renderWithIntl(
      <LegalPage page={{ ...page, effectiveDate: '2026-04-30', revisedDate: '2026-12-01' }} />,
      { locale: 'fr' },
    );
    expect(screen.getByRole('heading', { level: 1, name: page.title })).toBeInTheDocument();
    expect(screen.getByText(/30 avril 2026/)).toBeInTheDocument();
    expect(screen.getByText(/1(er)? décembre 2026/)).toBeInTheDocument();
    expect(screen.queryByText(/29 avril|30 novembre/)).toBeNull();
  });
});
