import { expect, test } from './fixtures';

test.describe('contact drawer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('link', { name: 'Say bonjour.' }).click();
    await expect(page.getByRole('dialog', { name: 'Say bonjour.' })).toBeVisible();
  });

  test('focuses the name field and validates the email on blur', async ({ page }) => {
    const name = page.getByLabel('Name');
    await expect(name).toBeFocused();
    await page.getByLabel('Email').fill('a@b');
    await page.getByLabel('Message').focus();
    await expect(page.getByText('That email doesn’t look quite right.')).toBeVisible();
  });

  test('sends once and confirms with the first name', async ({ page, emailRequests }) => {
    await page.getByLabel('Name').fill('Ada Lovelace');
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Message').fill('Hello, I would like to talk about a role.');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Merci, Ada.' })).toBeFocused();
    expect(emailRequests.count).toBe(1);
  });

  test('announces a failed send and keeps the message', async ({ page }) => {
    await page.route('https://api.emailjs.com/**', (route) =>
      route.fulfill({ status: 500, body: 'error' }),
    );
    await page.getByLabel('Name').fill('Ada');
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Message').fill('Hello, I would like to talk about a role.');
    await page.getByRole('button', { name: 'Send message' }).click();
    // Scoped: Next.js renders its own empty route-announcer alert.
    await expect(page.getByRole('dialog').getByRole('alert')).toHaveText(
      'Your message couldn’t be sent. Please try again in a moment.',
    );
    await expect(page.getByLabel('Message')).toHaveValue(
      'Hello, I would like to talk about a role.',
    );
  });

  test('closes with Escape and returns focus to the greeting', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Say bonjour.' })).toBeFocused();
  });
});

test('the /contact route works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/fr/contact');
  await expect(page.getByRole('heading', { level: 1, name: 'Dites bonjour.' })).toBeVisible();
  await expect(page.getByLabel('Courriel')).toBeVisible();

  // Sending needs JavaScript: the form cannot be submitted natively, so nothing reaches the URL.
  await page.getByLabel('Nom').fill('Ada');
  await page.getByLabel('Courriel').fill('ada@example.com');
  await page.getByLabel('Message').fill('Bonjour, au sujet d’un projet.');
  await expect(page.getByRole('button', { name: 'Envoyer', exact: true })).toBeDisabled();
  await page.getByLabel('Courriel').press('Enter');
  await page.waitForLoadState('load');
  expect(new URL(page.url()).search).toBe('');
  expect(page.url()).not.toContain('ada');
  await context.close();
});
