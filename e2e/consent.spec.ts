import type { Page } from '@playwright/test';
import { CONSENT_KEY, expect, GA_ID, pageViews, test } from './fixtures';

test.use({ consent: 'none' });

const banner = (page: Page, name = 'Cookies') => page.getByRole('region', { name });

test('nothing is loaded or stored for analytics before a decision', async ({
  page,
  analyticsRequests,
  context,
}) => {
  await page.goto('/en');
  await expect(banner(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(analyticsRequests).toEqual([]);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  expect((await context.cookies()).map((cookie) => cookie.name)).not.toContain('_ga');
});

test('rejecting keeps analytics off, persists, and the form still works', async ({
  page,
  analyticsRequests,
  emailRequests,
}) => {
  await page.goto('/en');
  await banner(page).getByRole('button', { name: 'Reject all' }).click();
  await expect(banner(page)).toHaveCount(0);
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(banner(page)).toHaveCount(0);
  expect(analyticsRequests).toEqual([]);

  await page.getByRole('link', { name: 'Say bonjour.' }).click();
  await page.getByLabel('Name').fill('Ada');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Message').fill('Hello there, about a project.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Merci, Ada.' })).toBeVisible();
  expect(emailRequests.count).toBe(1);
});

test('the banner returns on every load until a choice is made; nothing is measured meanwhile', async ({
  page,
  analyticsRequests,
}) => {
  await page.goto('/en');
  await expect(banner(page)).toBeVisible();

  // Opening the preferences and closing them without saving is not a choice.
  await banner(page).getByRole('button', { name: 'Choose' }).click();
  const preferences = page.getByRole('dialog', { name: 'Cookie preferences' });
  await expect(preferences).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(preferences).toBeHidden();
  await expect(banner(page)).toBeVisible();

  await page.reload();
  await expect(banner(page)).toBeVisible();
  await page.goto('/fr');
  await expect(banner(page, 'Témoins')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate((key) => localStorage.getItem(key), CONSENT_KEY)).toBeNull();
  expect(analyticsRequests).toEqual([]);

  // Tracking starts only with acceptance, and the banner stops appearing.
  await banner(page, 'Témoins').getByRole('button', { name: 'Tout accepter' }).click();
  await expect
    .poll(() => analyticsRequests.filter((url) => url.includes(`gtag/js?id=${GA_ID}`)).length)
    .toBe(1);
  await page.reload();
  await expect(banner(page, 'Témoins')).toHaveCount(0);
});

test('accepting loads gtag once with one page view per navigation', async ({
  page,
  analyticsRequests,
}) => {
  await page.goto('/en');
  await banner(page).getByRole('button', { name: 'Accept all' }).click();
  await expect
    .poll(() => analyticsRequests.filter((url) => url.includes(`gtag/js?id=${GA_ID}`)).length)
    .toBe(1);
  await expect.poll(() => pageViews(page)).toBe(1);

  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy policy' }).click();
  await page.waitForURL('**/en/privacy-policy');
  await expect.poll(() => pageViews(page)).toBe(2);
});

test('withdrawing consent deletes analytics cookies and disables collection', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/en');
  await banner(page).getByRole('button', { name: 'Accept all' }).click();
  // gtag.js is stubbed, so set the cookies Google would have set.
  const host = new URL(baseURL ?? 'http://localhost').hostname;
  await context.addCookies([
    { name: '_ga', value: 'GA1.1.1', domain: host, path: '/' },
    { name: '_ga_TEST000000', value: 'GS1.1.1', domain: host, path: '/' },
  ]);

  await page.getByRole('button', { name: 'Cookie preferences' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cookie preferences' });
  const analytics = dialog.getByRole('switch', { name: 'Analytics' });
  await expect(analytics).toHaveAttribute('aria-checked', 'true');
  await analytics.click();
  await dialog.getByRole('button', { name: 'Save choices' }).click();

  await expect
    .poll(async () =>
      (await context.cookies()).map((cookie) => cookie.name).filter((n) => n.startsWith('_ga')),
    )
    .toEqual([]);
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), GA_ID)).toBe(true);
  const stored = await page.evaluate((key) => localStorage.getItem(key), CONSENT_KEY);
  expect(JSON.parse(stored ?? '{}')).toMatchObject({
    version: 1,
    categories: { analytics: false },
  });
});

test('the cookie policy lists the inventory and reopens preferences', async ({ page }) => {
  await page.goto('/fr/politique-de-temoins');
  await banner(page, 'Témoins').getByRole('button', { name: 'Tout refuser' }).click();
  const table = page.getByRole('table', { name: 'Témoins et stockage utilisés sur ce site' });
  await expect(table.getByRole('row', { name: /_ga_\*/ })).toContainText('24 mois');
  await page.getByRole('button', { name: 'Gérer les préférences de témoins' }).click();
  await expect(page.getByRole('dialog', { name: 'Préférences de témoins' })).toBeVisible();
});

test('focused content is never hidden behind the banner (WCAG 2.4.11)', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Safari does not Tab to links by default');
  // Instant scrolling, so positions are final when measured.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/en');
  // Keyboard navigation from the previous footer link, starting with the target off screen.
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: /^LinkedIn/ })
    .focus();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press('Tab');
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'Privacy policy' });
  await expect(link).toBeFocused();
  const bannerBox = await banner(page).boundingBox();
  const linkBox = await link.boundingBox();
  expect(bannerBox && linkBox && linkBox.y + linkBox.height <= bannerBox.y + 1).toBe(true);
});

test.describe('returning visitor who accepted', () => {
  test.use({ consent: 'accepted' });

  test('gets no banner, gtag once and a single page view', async ({ page, analyticsRequests }) => {
    await page.goto('/fr');
    await expect(page.getByRole('region', { name: 'Témoins' })).toHaveCount(0);
    await expect
      .poll(() => analyticsRequests.filter((url) => url.includes(`gtag/js?id=${GA_ID}`)).length)
      .toBe(1);
    await expect.poll(() => pageViews(page)).toBe(1);
  });
});
