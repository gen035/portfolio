import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { draftMode } from 'next/headers';
import type { Messages } from 'next-intl';
import { cache } from 'react';
import { serverEnv } from '@/config/env.server';
import { siteConfig } from '@/config/site';
import messagesEn from '@/content/snapshot/messages.en.json';
import messagesFr from '@/content/snapshot/messages.fr.json';
import siteEn from '@/content/snapshot/site.en.json';
import siteFr from '@/content/snapshot/site.fr.json';
import { routing, type AppLocale } from '@/i18n/routing';
import { contentfulRequest } from '@/lib/contentful/client';
import { validateMessages } from '@/lib/contentful/mappers/messages';
import { mapLegalPage, mapSiteContent } from '@/lib/contentful/mappers/site';
import { LegalPagesQuery } from '@/lib/contentful/queries/legal';
import { MessagesQuery } from '@/lib/contentful/queries/messages';
import { SiteQuery } from '@/lib/contentful/queries/site';
import {
  ContentSnapshotSchema,
  type ContentSnapshot,
  type LegalKind,
  type LegalPage,
  type SiteContent,
} from '@/types/content';
import { CONTENT_TAGS } from './tags';

// Bundled last-known-good snapshot: static imports keep it available in serverless functions.
const bundledSite: Record<AppLocale, unknown> = { en: siteEn, fr: siteFr };
const bundledMessages: Record<AppLocale, Messages> = { en: messagesEn, fr: messagesFr };

/** Test-fixture override directory; honoured only when CONTENT_SOURCE=snapshot. */
function snapshotOverrideDir(): string | undefined {
  const env = serverEnv();
  return env.CONTENT_SOURCE === 'snapshot' ? env.CONTENT_SNAPSHOT_DIR : undefined;
}

async function readSnapshot(file: string): Promise<unknown> {
  const dir = snapshotOverrideDir();
  return dir ? JSON.parse(await readFile(path.resolve(dir, file), 'utf8')) : undefined;
}

/** Last-known-good content: site plus both legal pages. */
export async function snapshotContent(locale: AppLocale): Promise<ContentSnapshot> {
  return ContentSnapshotSchema.parse(
    (await readSnapshot(`site.${locale}.json`)) ?? bundledSite[locale],
  );
}

async function snapshotSite(locale: AppLocale): Promise<SiteContent> {
  const { settings, home } = await snapshotContent(locale);
  return { settings, home };
}

async function snapshotMessages(locale: AppLocale): Promise<Messages> {
  const raw = await readSnapshot(`messages.${locale}.json`);
  if (raw === undefined) return bundledMessages[locale];
  const messages = validateMessages(raw, messagesEn, siteConfig.htmlLang[locale]);
  if (!messages) {
    throw new Error(
      `[content] messages.${locale}.json in CONTENT_SNAPSHOT_DIR has an invalid key set`,
    );
  }
  return messages;
}

/** Published (tagged, cached) or draft (uncached) content straight from Contentful. */
export async function fetchSiteContent(locale: AppLocale, preview: boolean): Promise<SiteContent> {
  const site = await contentfulRequest(
    SiteQuery,
    {
      locale: siteConfig.contentfulLocales[locale],
      defaultLocale: siteConfig.contentfulLocales[routing.defaultLocale],
      preview,
    },
    { preview, tags: [CONTENT_TAGS.all, CONTENT_TAGS.site] },
  );
  return mapSiteContent(site);
}

/** One legal page from Contentful; throws ContentMappingError if it is unpublished or invalid. */
export async function fetchLegalPage(
  locale: AppLocale,
  kind: LegalKind,
  preview: boolean,
): Promise<LegalPage> {
  const legal = await contentfulRequest(
    LegalPagesQuery,
    { locale: siteConfig.contentfulLocales[locale], preview },
    { preview, tags: [CONTENT_TAGS.all, CONTENT_TAGS.legal] },
  );
  return mapLegalPage(legal, kind);
}

/** CMS dictionary validated against the snapshot key set and ICU syntax; null when invalid. */
export async function fetchMessages(locale: AppLocale, preview: boolean): Promise<Messages | null> {
  const result = await contentfulRequest(
    MessagesQuery,
    { locale: siteConfig.contentfulLocales[locale], preview },
    { preview, tags: [CONTENT_TAGS.all, CONTENT_TAGS.messages] },
  );
  return validateMessages(result.translations?.messages, messagesEn, siteConfig.htmlLang[locale]);
}

/**
 * Saved but unpublished content is shown in Draft Mode and on the local dev server (`next dev`),
 * so editors see changes without publishing. Production builds (Vercel, `next start`) never
 * preview outside Draft Mode.
 */
async function isPreview(): Promise<boolean> {
  return process.env.NODE_ENV === 'development' || (await draftMode()).isEnabled;
}

function warnFallback(locale: AppLocale, source: 'site' | 'legal' | 'messages', error: unknown) {
  // Error names only: messages may carry request details.
  const reason = error instanceof Error ? error.name : 'InvalidMessages';
  console.warn('[content] snapshot fallback', { locale, source, reason });
}

/**
 * Site content for a locale. Snapshot mode reads the committed snapshot. Preview (Draft Mode or
 * `next dev`) fetches unpublished content and surfaces errors to editors. Published mode falls back to the
 * last-known-good snapshot when Contentful fails or returns invalid content.
 */
export const getSiteContent = cache(async (locale: AppLocale): Promise<SiteContent> => {
  if (serverEnv().CONTENT_SOURCE === 'snapshot') return snapshotSite(locale);
  if (await isPreview()) return fetchSiteContent(locale, true);
  try {
    return await fetchSiteContent(locale, false);
  } catch (error) {
    warnFallback(locale, 'site', error);
    return snapshotSite(locale);
  }
});

/**
 * One legal page, independent of the rest of the site: an unpublished or invalid policy falls back
 * to its own snapshot copy without affecting other pages.
 */
export const getLegalPage = cache(
  async (locale: AppLocale, kind: LegalKind): Promise<LegalPage> => {
    if (serverEnv().CONTENT_SOURCE === 'snapshot')
      return (await snapshotContent(locale)).legal[kind];
    if (await isPreview()) return fetchLegalPage(locale, kind, true);
    try {
      return await fetchLegalPage(locale, kind, false);
    } catch (error) {
      warnFallback(locale, 'legal', error);
      return (await snapshotContent(locale)).legal[kind];
    }
  },
);

/** UI dictionary; never exposes raw keys: an invalid CMS dictionary falls back as a whole. */
export const getMessages = cache(async (locale: AppLocale): Promise<Messages> => {
  if (serverEnv().CONTENT_SOURCE === 'snapshot') return snapshotMessages(locale);
  try {
    const messages = await fetchMessages(locale, await isPreview());
    if (messages) return messages;
    warnFallback(locale, 'messages', undefined);
  } catch (error) {
    warnFallback(locale, 'messages', error);
  }
  return bundledMessages[locale];
});
