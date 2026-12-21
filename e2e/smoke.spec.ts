import { expect, test } from './fixtures';

test('home responds with a Canadian locale document', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('lang', /^(en|fr)-CA$/);
});

test('pages link the favicon set and a manifest whose icons resolve', async ({ page, request }) => {
  await page.goto('/fr');
  const href = (selector: string) => page.locator(`head ${selector}`).first().getAttribute('href');
  const links = {
    ico: await href('link[rel="icon"][href^="/favicon.ico"]'),
    svg: await href('link[rel="icon"][type="image/svg+xml"]'),
    apple: await href('link[rel="apple-touch-icon"]'),
    manifest: await href('link[rel="manifest"]'),
  };
  const expectedType = {
    ico: 'image/x-icon',
    svg: 'image/svg+xml',
    apple: 'image/png',
    manifest: 'application/manifest+json',
  };
  for (const [kind, url] of Object.entries(links) as [keyof typeof links, string | null][]) {
    expect(url, kind).toBeTruthy();
    const response = await request.get(url ?? '');
    expect(response.status(), kind).toBe(200);
    expect(response.headers()['content-type'], kind).toContain(expectedType[kind]);
  }

  const manifest = (await (await request.get(links.manifest ?? '')).json()) as {
    name: string;
    icons: { src: string; sizes: string }[];
  };
  expect(manifest.name).toBe('Genevieve Perron Migneron');
  expect(manifest.icons.map((icon) => icon.sizes)).toEqual(['192x192', '512x512']);
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()['content-type'], icon.src).toContain('image/png');
  }
});
