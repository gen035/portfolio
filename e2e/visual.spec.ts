import { expect, test } from './fixtures';

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const PATHS = ['/en', '/fr', '/fr/politique-de-temoins'];
/** `npm run e2e:stress` builds with e2e/fixtures/stress (long French, missing optional content). */
const stress = Boolean(process.env.E2E_SNAPSHOT_DIR);

for (const scheme of ['light', 'dark'] as const) {
  for (const path of PATHS) {
    for (const width of WIDTHS) {
      test(`${path} at ${width}px (${scheme})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await page.evaluate(() => document.fonts.ready);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(0);

        if (!stress) {
          const name = `${path.slice(1).replaceAll('/', '_')}-${width}${scheme === 'dark' ? '-dark' : ''}.png`;
          // Photos come from the CMS; mask them so baselines track layout and type only.
          await expect(page).toHaveScreenshot(name, {
            fullPage: true,
            mask: [page.locator('img')],
            animations: 'disabled',
            maxDiffPixelRatio: 0.01,
          });
        }
      });
    }
  }
}
