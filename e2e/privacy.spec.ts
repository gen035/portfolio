import type { BrowserContext, Page } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * CLAUDE.md §9.6 matrix: storage and network per consent state, compared with
 * src/config/cookies.ts. Keep REGISTERED in sync with the registry.
 */
const REGISTERED = {
  cookie: [/^__prerender_bypass$/, /^_ga$/, /^_ga_/],
  localStorage: [/^gpm-consent$/, /^gpm-theme$/],
  sessionStorage: [] as RegExp[],
  indexedDB: [] as RegExp[],
};

/**
 * Contentful's image CDN delivers the photographs to every visitor. It is disclosed in both policies
 * (images delivered by Contentful) and sets no storage; every other third-party host is gated.
 */
const CONTENT_DELIVERY_HOSTS: Record<string, true> = { 'images.ctfassets.net': true };

type Inventory = Record<keyof typeof REGISTERED, string[]>;

async function inventory(page: Page, context: BrowserContext): Promise<Inventory> {
  const browserStorage = await page.evaluate(async () => ({
    localStorage: Object.keys(localStorage),
    sessionStorage: Object.keys(sessionStorage),
    indexedDB:
      'databases' in indexedDB ? (await indexedDB.databases()).map((db) => db.name ?? '') : [],
  }));
  return { cookie: (await context.cookies()).map((cookie) => cookie.name), ...browserStorage };
}

function unregistered(found: Inventory): string[] {
  return (Object.keys(found) as (keyof Inventory)[]).flatMap((type) =>
    found[type]
      .filter((name) => !REGISTERED[type].some((pattern) => pattern.test(name)))
      .map((name) => `${type}:${name}`),
  );
}

test.use({ consent: 'none' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const violations: string[] = [];
    Reflect.set(window, '__cspViolations', violations);
    document.addEventListener('securitypolicyviolation', (event) =>
      violations.push(
        `${event.violatedDirective} ${event.blockedURI} @ ${event.sourceFile}:${event.lineNumber}`,
      ),
    );
  });
});

const cspViolations = (page: Page) =>
  page.evaluate(() => (Reflect.get(window, '__cspViolations') as string[] | undefined) ?? []);

test('storage, requests and CSP across consent states', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://localhost').origin;
  const hosts = new Set<string>();
  page.on('request', (request) => {
    const url = new URL(request.url());
    const thirdParty = url.protocol.startsWith('http') && url.origin !== origin;
    if (thirdParty && !CONTENT_DELIVERY_HOSTS[url.host]) hosts.add(url.host);
  });

  // 1. Before any decision: no third-party request besides content delivery, no storage at all.
  await page.goto('/en');
  await page.waitForLoadState('networkidle');
  expect([...hosts], 'third-party hosts before consent').toEqual([]);
  expect(await inventory(page, context)).toEqual({
    cookie: [],
    localStorage: [],
    sessionStorage: [],
    indexedDB: [],
  });

  // 2. Reject: only the registered consent record.
  await page
    .getByRole('region', { name: 'Cookies' })
    .getByRole('button', { name: 'Reject all' })
    .click();
  await page.goto('/fr/politique-de-temoins');
  await page.waitForLoadState('networkidle');
  expect([...hosts], 'third-party hosts after rejection').toEqual([]);
  const rejected = await inventory(page, context);
  expect(rejected.localStorage).toEqual(['gpm-consent']);
  expect(unregistered(rejected)).toEqual([]);

  // 3. Accept via preferences: Google Tag Manager only.
  await page.getByRole('button', { name: 'Gérer les préférences de témoins' }).click();
  await page.getByRole('switch', { name: 'Mesure d’audience' }).click();
  await page.getByRole('button', { name: 'Enregistrer mes choix' }).click();
  await expect.poll(() => [...hosts]).toEqual(['www.googletagmanager.com']);
  expect(unregistered(await inventory(page, context))).toEqual([]);

  // 4. The contact form talks to EmailJS only when submitted.
  await page.goto('/fr');
  await page.getByRole('link', { name: 'Dites bonjour.' }).click();
  await page.getByLabel('Nom').fill('Ada');
  await page.getByLabel('Courriel').fill('ada@example.com');
  await page.getByLabel('Message').fill('Bonjour, au sujet d’un projet.');
  await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Merci, Ada.' })).toBeVisible();
  expect([...hosts].sort()).toEqual(['api.emailjs.com', 'www.googletagmanager.com']);

  // 5. The theme toggle stores only the registered necessary preference.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: /^Passer au thème (sombre|clair)$/ }).click();
  expect((await inventory(page, context)).localStorage).toContain('gpm-theme');
  expect(unregistered(await inventory(page, context))).toEqual([]);

  expect(await cspViolations(page)).toEqual([]);
});
