import { expect, test } from './fixtures';

const DARK_PAPER = 'rgb(21, 20, 16)';
const LIGHT_PAPER = 'rgb(242, 239, 233)';
const LIGHTBOX_INK = 'rgb(23, 22, 15)';
const THEME_KEY = 'gpm-theme';

test.describe('system dark, nothing stored', () => {
  test.use({ colorScheme: 'dark' });

  test('follows the system setting without saving anything', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBeNull();
  });

  test('keeps the lightbox on its dark ink surface', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: /^Open photo 01/ }).click();
    await expect(page.getByRole('dialog')).toHaveCSS('background-color', LIGHTBOX_INK);
  });
});

test.describe('system light', () => {
  test.use({ colorScheme: 'light' });

  test('the toggle overrides the system setting and persists across pages', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_PAPER);
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);

    await page.goto('/fr');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Passer au thème clair' })).toBeVisible();

    await page.getByRole('button', { name: 'Passer au thème clair' }).click();
    await page.reload();
    await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_PAPER);
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('light');
  });

  test('applies the stored theme before any bundle runs', async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'dark'), THEME_KEY);
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);
    // Without hydration, CSS alone picks the toggle's icon and accessible name.
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  });

  test('follows live system changes only while nothing is stored', async ({ page }) => {
    await page.goto('/en');
    // The system listener attaches after hydration.
    await page.waitForLoadState('networkidle');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await page.evaluate((key) => localStorage.setItem(key, 'light'), THEME_KEY);
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect
      .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
      .toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' });

  test('the system theme applies and the toggle is hidden', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK_PAPER);
    await expect(page.locator('.theme-toggle')).toBeHidden();
  });
});
