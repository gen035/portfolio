import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Messages } from 'next-intl';
import { cache } from 'react';
import { serverEnv } from '@/config/env.server';
import messagesEn from '@/content/snapshot/messages.en.json';
import messagesFr from '@/content/snapshot/messages.fr.json';
import siteEn from '@/content/snapshot/site.en.json';
import siteFr from '@/content/snapshot/site.fr.json';
import type { AppLocale } from '@/i18n/routing';
import {
  SiteContentSchema,
  type LegalKind,
  type LegalPage,
  type SiteContent,
} from '@/types/content';

// Bundled last-known-good snapshot: static imports keep it available in serverless functions.
const bundledSite: Record<AppLocale, unknown> = { en: siteEn, fr: siteFr };
const bundledMessages: Record<AppLocale, Messages> = { en: messagesEn, fr: messagesFr };

function leafKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    leafKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

const messageKeys = leafKeys(messagesEn).sort().join('\n');

/** Accepts only dictionaries with exactly the snapshot key set and string values. */
function isMessages(value: unknown): value is Messages {
  if (leafKeys(value).sort().join('\n') !== messageKeys) return false;
  const strings = (node: unknown): boolean =>
    typeof node === 'string' ||
    (typeof node === 'object' && node !== null && Object.values(node).every(strings));
  return strings(value);
}

/** Test-fixture override directory; honoured only when CONTENT_SOURCE=snapshot. */
function snapshotOverrideDir(): string | undefined {
  const env = serverEnv();
  return env.CONTENT_SOURCE === 'snapshot' ? env.CONTENT_SNAPSHOT_DIR : undefined;
}

export const getSiteContent = cache(async (locale: AppLocale): Promise<SiteContent> => {
  const dir = snapshotOverrideDir();
  const raw: unknown = dir
    ? JSON.parse(await readFile(path.resolve(dir, `site.${locale}.json`), 'utf8'))
    : bundledSite[locale];
  return SiteContentSchema.parse(raw);
});

export const getLegalPage = cache(
  async (locale: AppLocale, kind: LegalKind): Promise<LegalPage> =>
    (await getSiteContent(locale)).legal[kind],
);

export const getMessages = cache(async (locale: AppLocale): Promise<Messages> => {
  const dir = snapshotOverrideDir();
  if (!dir) return bundledMessages[locale];
  const raw: unknown = JSON.parse(
    await readFile(path.resolve(dir, `messages.${locale}.json`), 'utf8'),
  );
  if (!isMessages(raw)) {
    throw new Error(
      `[content] messages.${locale}.json in CONTENT_SNAPSHOT_DIR has an invalid key set`,
    );
  }
  return raw;
});
