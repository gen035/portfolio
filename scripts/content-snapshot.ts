import { loadEnvConfig } from '@next/env';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { routing } from '@/i18n/routing';
import { fetchLegalPage, fetchMessages, fetchSiteContent, snapshotContent } from '@/lib/content';
import { ContentSnapshotSchema, LEGAL_KINDS } from '@/types/content';

/**
 * Refreshes the committed last-known-good snapshot from published Contentful content. Each part
 * (site, each legal page, messages) is replaced only when its live version validates; a part that
 * fails keeps its current snapshot copy and the script exits 1 so the gap is visible.
 * Run with `npm run content:snapshot` (react-server conditions allow server-only modules).
 */
loadEnvConfig(process.cwd());

const snapshotFile = (name: string) =>
  fileURLToPath(new URL(`../src/content/snapshot/${name}`, import.meta.url));

const reason = (error: unknown) =>
  error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error';

async function main() {
  const failures: string[] = [];
  for (const locale of routing.locales) {
    const current = await snapshotContent(locale);
    const next = { ...current, legal: { ...current.legal } };

    try {
      Object.assign(next, await fetchSiteContent(locale, false));
    } catch (error) {
      failures.push(`${locale} site — ${reason(error)}`);
    }
    for (const kind of LEGAL_KINDS) {
      try {
        const page = await fetchLegalPage(locale, kind, false);
        next.legal = { ...next.legal, [kind]: page };
      } catch (error) {
        failures.push(`${locale} legal.${kind} — ${reason(error)}`);
      }
    }
    await writeFile(
      snapshotFile(`site.${locale}.json`),
      `${JSON.stringify(ContentSnapshotSchema.parse(next), null, 2)}\n`,
    );
    console.log(`wrote src/content/snapshot/site.${locale}.json`);

    const messages = await fetchMessages(locale, false).catch(() => null);
    if (messages) {
      await writeFile(
        snapshotFile(`messages.${locale}.json`),
        `${JSON.stringify(messages, null, 2)}\n`,
      );
      console.log(`wrote src/content/snapshot/messages.${locale}.json`);
    } else {
      failures.push(`${locale} messages — missing, or failed key-parity/ICU validation`);
    }
  }

  if (failures.length > 0) {
    console.error(`✖ Kept the previous snapshot for:\n  ${failures.join('\n  ')}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(`✖ Snapshot not updated: ${reason(error)}`);
  process.exitCode = 1;
});
