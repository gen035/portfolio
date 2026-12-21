import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runMigration } from 'contentful-migration';
import { z } from 'zod';
import {
  createCmaClient,
  getEntryOrNull,
  publishEntry,
  runScript,
  upsertEntry,
} from './lib/client';
import { cmaEnv } from './lib/env';
import { EN, single } from './lib/fields';
import { pendingMigrations } from './lib/migrations';

const MIGRATIONS_DIR = fileURLToPath(new URL('../migrations/', import.meta.url));
const VERSION_ENTRY_ID = 'migrationVersion';

runScript(async () => {
  const env = cmaEnv();
  const client = createCmaClient(env);

  const versionEntry = await getEntryOrNull(client, VERSION_ENTRY_ID);
  const stored: unknown = versionEntry?.fields.version;
  const current = z.object({ [EN]: z.number().int() }).safeParse(stored).data?.[EN] ?? 0;

  const pending = pendingMigrations(await readdir(MIGRATIONS_DIR), current);
  if (pending.length === 0) {
    console.log(`Content model up to date (version ${current})`);
    return;
  }

  for (const { version, fileName } of pending) {
    console.log(`→ Running ${fileName}`);
    await runMigration({
      filePath: path.join(MIGRATIONS_DIR, fileName),
      spaceId: env.spaceId,
      environmentId: env.environmentId,
      accessToken: env.accessToken,
      yes: true,
    });
    // Recorded after each file so an interrupted run resumes at the next migration.
    const { entry } = await upsertEntry(client, {
      id: VERSION_ENTRY_ID,
      contentTypeId: 'migrationVersion',
      fields: { internalName: single('Migration version'), version: single(version) },
    });
    await publishEntry(client, entry);
    console.log(`✓ Content model at version ${version}`);
  }
});
