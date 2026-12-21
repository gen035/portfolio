import { expect, navigationLink, test } from './fixtures';

test.describe('locales and routing', () => {
  for (const [acceptLanguage, expected] of [
    ['en-CA,en;q=0.9', '/en'],
    ['fr-CA,fr;q=0.9', '/fr'],
  ] as const) {
    test(`root redirects ${acceptLanguage} to ${expected}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        locale: acceptLanguage.split(',')[0],
        extraHTTPHeaders: { 'Accept-Language': acceptLanguage },
      });
      const page = await context.newPage();
      await page.goto('/');
      await expect(page).toHaveURL(new RegExp(`${expected}$`));
      await context.close();
    });
  }

  test('legacy French legal URLs redirect permanently', async ({ request }) => {
    const response = await request.get('/fr/cookie-policy', { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe('/fr/politique-de-temoins');
  });

  test('legal pages exist in both locales', async ({ page }) => {
    for (const [path, heading] of [
      ['/en/privacy-policy', 'Privacy Policy'],
      ['/fr/politique-de-confidentialite', 'Politique de confidentialité'],
      ['/en/cookie-policy', 'Cookie Policy'],
      ['/fr/politique-de-temoins', 'Politique de témoins'],
    ] as const) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    }
  });

  test('unknown pages return a localized 404', async ({ page }) => {
    const response = await page.goto('/fr/nope');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
  });
});

test.describe('language switch', () => {
  test('keeps the current section', async ({ page }) => {
    await page.goto('/en#photography');
    await page.getByRole('button', { name: 'Français' }).click();
    await page.waitForURL('**/fr#photography');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
    await expect(page.getByRole('button', { name: 'Français' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('maps the localized legal slug', async ({ page }) => {
    await page.goto('/fr/politique-de-temoins');
    await page.getByRole('button', { name: 'English' }).click();
    await page.waitForURL('**/en/cookie-policy');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cookie Policy');
  });
});

test.describe('home page', () => {
  for (const [locale, name] of [
    ['en', 'Download résumé (PDF)'],
    ['fr', 'Télécharger le CV (PDF)'],
  ] as const) {
    test(`résumé link serves the ${locale} PDF`, async ({ page, request }) => {
      await page.goto(`/${locale}`);
      const href = await page.getByRole('link', { name }).getAttribute('href');
      expect(href).toMatch(new RegExp(`/genevieve_perron-migneron_${locale}\\.pdf$`));
      const pdf = await request.get(href ?? '');
      expect(pdf.status()).toBe(200);
      expect(pdf.headers()['content-type']).toContain('application/pdf');
    });
  }

  test('navigation anchors scroll to their section', async ({ page }) => {
    await page.goto('/en');
    await (await navigationLink(page, 'Engineering')).click();
    await expect(page).toHaveURL(/#engineering$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Engineering' })).toBeInViewport();
  });

  test('skip link moves to the main content', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari does not Tab to links by default');
    await page.goto('/en');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});
