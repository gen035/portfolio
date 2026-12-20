import { test as base, expect } from '@playwright/test';

const GOOGLE_ANALYTICS =
  /^https:\/\/([a-z0-9-]+\.)*(google-analytics\.com|googletagmanager\.com)\//;

interface NetworkFixtures {
  /** URLs of every request made to Google Analytics / Tag Manager (fulfilled with an empty 200). */
  analyticsRequests: string[];
  /** Number of EmailJS send requests (fulfilled with 200 OK unless a test overrides the route). */
  emailRequests: { count: number };
}

export const test = base.extend<NetworkFixtures>({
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
});

export { expect };
