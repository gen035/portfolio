import { loadEnvConfig } from '@next/env';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { routing } from '@/i18n/routing';
import { fetchMessages, fetchSiteContent } from '@/lib/content';

/**
 * Refreshes the committed last-known-good snapshot from published Contentful content.
 * Everything is fetched and validated first; nothing is written unless both locales succeed.
 * Run with `npm run content:snapshot` (react-server conditions allow server-only modules).
 */
loadEnvConfig(process.cwd());

const snapshotFile = (name: string) =>
  fileURLToPath(new URL(`../src/content/snapshot/${name}`, import.meta.url));

async function main() {
  const files: [string, unknown][] = [];
  for (const locale of routing.locales) {
    const site = await fetchSiteContent(locale, false);
    const messages = await fetchMessages(locale, false);
    if (!messages) {
      throw new Error(`translations (${locale}) failed key-parity or ICU validation`);
    }
    files.push([`site.${locale}.json`, site], [`messages.${locale}.json`, messages]);
  }
  for (const [name, data] of files) {
    await writeFile(snapshotFile(name), `${JSON.stringify(data, null, 2)}\n`);
    console.log(`wrote src/content/snapshot/${name}`);
  }
}

main().catch((error: unknown) => {
  console.error(
    `✖ Snapshot not updated: ${error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error'}`,
  );
  process.exitCode = 1;
});
