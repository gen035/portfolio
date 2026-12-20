import { expect, test } from './fixtures';

test('home responds with a Canadian locale document', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('lang', /^(en|fr)-CA$/);
});
