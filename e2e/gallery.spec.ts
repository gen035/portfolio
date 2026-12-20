import { expect, test } from './fixtures';

test('opens a photo, closes with Escape and restores focus', async ({ page }) => {
  await page.goto('/en');
  const trigger = page.getByRole('button', { name: /^Open photo 02:/ });
  await trigger.click();
  const viewer = page.getByRole('dialog', { name: 'Photo viewer' });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('img')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('"Ask about this photo" opens the contact drawer prefilled', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: /^Open photo 03:/ }).click();
  await page.getByRole('button', { name: 'Ask about this photo' }).click();
  await expect(page.getByRole('radio', { name: 'A photo' })).toBeChecked();
  await expect(page.getByLabel('Message')).toHaveValue(/^Hi Gen, I’m writing about “.+”\.\n\n$/);
  await expect(page.getByLabel('Name')).toBeFocused();
});
