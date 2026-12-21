import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  // Readable failure: rule id, impact and the first offending selectors.
  expect(
    violations.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes
          .slice(0, 3)
          .map((n) => n.target.join(' '))
          .join(' | ')}`,
    ),
  ).toEqual([]);
}

test.describe('pages', () => {
  for (const path of [
    '/en',
    '/fr',
    '/en/privacy-policy',
    '/fr/politique-de-confidentialite',
    '/en/cookie-policy',
    '/fr/politique-de-temoins',
    '/en/contact',
    '/fr/nope',
  ]) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }
});

test.describe('interactive states', () => {
  test('contact drawer with validation errors', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('link', { name: 'Say bonjour.' }).click();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Please add your name.')).toBeVisible();
    await expectNoViolations(page);
  });

  test('photo lightbox', async ({ page }) => {
    await page.goto('/fr');
    await page.getByRole('button', { name: /^Ouvrir la photo 01/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page);
  });

  test('mobile menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/fr');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expectNoViolations(page);
  });
});

test.describe('dark theme', () => {
  test.use({ colorScheme: 'dark' });

  for (const path of ['/en', '/fr/politique-de-temoins', '/en/contact']) {
    test(`${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expectNoViolations(page);
    });
  }

  test('contact drawer with validation errors', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('link', { name: 'Say bonjour.' }).click();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Please add your name.')).toBeVisible();
    await expectNoViolations(page);
  });
});

test.describe('consent', () => {
  test.use({ consent: 'none' });

  test('banner', async ({ page }) => {
    await page.goto('/fr');
    await expect(page.getByRole('region', { name: 'Témoins' })).toBeVisible();
    await expectNoViolations(page);
  });

  test('preferences dialog', async ({ page }) => {
    await page.goto('/en');
    await page
      .getByRole('region', { name: 'Cookies' })
      .getByRole('button', { name: 'Choose' })
      .click();
    await expect(page.getByRole('dialog', { name: 'Cookie preferences' })).toBeVisible();
    await expectNoViolations(page);
  });
});
