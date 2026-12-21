import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import messagesEn from '@/content/snapshot/messages.en.json';
import messagesFr from '@/content/snapshot/messages.fr.json';
import siteEn from '@/content/snapshot/site.en.json';
import siteFr from '@/content/snapshot/site.fr.json';
import { ContentSnapshotSchema } from '@/types/content';
import { ensureAsset } from './lib/assets';
import { createCmaClient, publishAsset, publishEntry, runScript, upsertEntry } from './lib/client';
import { cmaEnv } from './lib/env';
import { EN, FR } from './lib/fields';
import { buildSeedEntries, DRAFT_ENTRY_IDS, RESUME_ASSET_ID } from './lib/seed-entries';

const publicFile = (name: string) =>
  fileURLToPath(new URL(`../../public/${name}`, import.meta.url));

/** `--only=<id>[,<id>]` upserts just those entries and skips the résumé asset. */
function parseOnly(args: string[]): Set<string> | null {
  const arg = args.find((value) => value.startsWith('--only='));
  return arg ? new Set(arg.slice('--only='.length).split(',').filter(Boolean)) : null;
}

runScript(async () => {
  const en = ContentSnapshotSchema.parse(siteEn);
  const fr = ContentSnapshotSchema.parse(siteFr);
  const only = parseOnly(process.argv.slice(2));
  const allSpecs = buildSeedEntries(en, fr, { en: messagesEn, fr: messagesFr });
  if (only) {
    const known = new Set(allSpecs.map((spec) => spec.id));
    const unknown = [...only].filter((id) => !known.has(id));
    if (unknown.length > 0) throw new Error(`--only: unknown entry id(s): ${unknown.join(', ')}`);
  }
  const specs = only ? allSpecs.filter((spec) => only.has(spec.id)) : allSpecs;

  const env = cmaEnv();
  const client = createCmaClient(env);
  if (!only) {
    const resumeFiles = { [EN]: en.settings.resume.fileName, [FR]: fr.settings.resume.fileName };
    const { asset: resume, change: resumeChange } = await ensureAsset(client, {
      id: RESUME_ASSET_ID,
      title: { [EN]: 'Résumé (English)', [FR]: 'CV (français)' },
      files: Object.fromEntries(
        await Promise.all(
          Object.entries(resumeFiles).map(async ([locale, fileName]) => [
            locale,
            {
              contentType: 'application/pdf',
              fileName,
              // Copy into a standalone ArrayBuffer (Node may pool Buffer memory).
              data: new Uint8Array(await readFile(publicFile(fileName))).buffer,
            },
          ]),
        ),
      ),
    });
    await publishAsset(client, resume);
    console.log(`asset ${RESUME_ASSET_ID}: ${resumeChange}, published`);
  }

  const drafts: string[] = [];
  for (const spec of specs) {
    const { entry, change } = await upsertEntry(client, spec);
    if (DRAFT_ENTRY_IDS[spec.id]) {
      drafts.push(spec.id);
      console.log(`entry ${spec.id}: ${change}, left as draft`);
      continue;
    }
    await publishEntry(client, entry);
    console.log(`entry ${spec.id}: ${change}, published`);
  }

  console.log(
    [
      '',
      `Left as drafts: ${drafts.join(', ') || 'none'}.`,
      ...(only
        ? []
        : [
            'Next: npm run cf:import-photos, curate photos (FR titles/alt text), then publish photographs,',
            'heroSection, photographySection, homePage; publish legal-* after owner review.',
          ]),
    ].join('\n'),
  );
});
