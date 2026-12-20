import { test as base, expect, type Page } from '@playwright/test';

const GOOGLE_ANALYTICS =
  /^https:\/\/([a-z0-9-]+\.)*(google-analytics\.com|googletagmanager\.com)\//;

export const GA_ID = 'G-TEST000000';
export const CONSENT_KEY = 'gpm-consent';

interface Fixtures {
  /** URLs of every request made to Google Analytics / Tag Manager (fulfilled with an empty 200). */
  analyticsRequests: string[];
  /** Number of EmailJS send requests (fulfilled with 200 OK unless a test overrides the route). */
  emailRequests: { count: number };
}

interface Options {
  /** Stored consent decision before the first page load; `none` shows the banner. */
  consent: 'none' | 'rejected' | 'accepted';
}

export const test = base.extend<Fixtures & Options>({
  consent: ['rejected', { option: true }],
  analyticsRequests: [
    async ({ context }, use) => {
      const urls: string[] = [];
      await context.route(GOOGLE_ANALYTICS, async (route) => {
        urls.push(route.request().url());
        await route.fulfill({ status: 200, body: '' });
      });
      await use(urls);
    },
    { auto: true },
  ],
  emailRequests: [
    async ({ context }, use) => {
      const counter = { count: 0 };
      await context.route('https://api.emailjs.com/**', async (route) => {
        counter.count += 1;
        await route.fulfill({ status: 200, body: 'OK' });
      });
      await use(counter);
    },
    { auto: true },
  ],
  page: async ({ page, consent }, use) => {
    if (consent !== 'none') {
      await page.addInitScript(
        ([key, analytics]) => {
          // Only before the first decision: tests that change consent keep their own record.
          if (localStorage.getItem(key)) return;
          localStorage.setItem(
            key,
            JSON.stringify({
              version: 1,
              decidedAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
              categories: { analytics },
            }),
          );
        },
        [CONSENT_KEY, consent === 'accepted'] as const,
      );
    }
    await use(page);
  },
});

/** Opens the mobile menu first when the desktop navigation is hidden. */
export async function navigationLink(page: Page, name: string) {
  const menu = page.getByRole('button', { name: /^(Menu)$/ });
  if (await menu.isVisible()) await menu.click();
  return page
    .getByRole('navigation', { name: /^(Main|Principale)$/ })
    .getByRole('link', { name })
    .filter({ visible: true })
    .first();
}

/** Page-view events pushed to the gtag queue (dataLayer holds `arguments` objects). */
export function pageViews(page: Page) {
  return page.evaluate(
    () =>
      (window.dataLayer ?? []).filter((entry) => {
        const args = Array.from(entry as ArrayLike<unknown>);
        return args[0] === 'event' && args[1] === 'page_view';
      }).length,
  );
}

export { expect };
