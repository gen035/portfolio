// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import messagesEn from '@/content/snapshot/messages.en.json';
import siteEn from '@/content/snapshot/site.en.json';
import legalFixture from '@/lib/contentful/__fixtures__/legal.preview.en.json';
import siteFixture from '@/lib/contentful/__fixtures__/site.preview.en.json';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  draft: { isEnabled: false },
}));
vi.mock('@/lib/contentful/client', () => ({ contentfulRequest: mocks.request }));
vi.mock('next/headers', () => ({ draftMode: async () => mocks.draft }));

const OVERRIDE_NAME = 'Fixture Owner';
let dir: string;

beforeEach(async () => {
  vi.resetModules();
  mocks.request.mockReset();
  mocks.draft.isEnabled = false;
  dir = await mkdtemp(path.join(tmpdir(), 'content-snapshot-'));
  await writeFile(
    path.join(dir, 'site.en.json'),
    JSON.stringify({ ...siteEn, settings: { ...siteEn.settings, ownerName: OVERRIDE_NAME } }),
  );
  await writeFile(
    path.join(dir, 'messages.en.json'),
    JSON.stringify({ ...messagesEn, common: { ...messagesEn.common, close: 'Fixture close' } }),
  );
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** Fresh module per test: React cache() and serverEnv() memoize. */
const load = () => import('./index');

function useContentful() {
  vi.stubEnv('CONTENT_SOURCE', 'contentful');
  vi.stubEnv('CONTENTFUL_SPACE_ID', 'space');
  vi.stubEnv('CONTENTFUL_DELIVERY_TOKEN', 'delivery-secret');
}

/** Answers by query name: Site, LegalPages, Messages. */
function respondWith(responses: Record<string, unknown>) {
  mocks.request.mockImplementation(async (document: { toString(): string }) => {
    const name = /query (\w+)/.exec(document.toString())?.[1] ?? '';
    if (!(name in responses)) throw new Error(`unexpected query ${name}`);
    const response = responses[name];
    if (response instanceof Error) throw response;
    return response;
  });
}

describe('content layer: snapshot mode', () => {
  it('returns parsed EN and FR content from the bundled snapshot', async () => {
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', '');
    const { getSiteContent, getLegalPage, getMessages } = await load();

    const [en, fr] = await Promise.all([getSiteContent('en'), getSiteContent('fr')]);
    expect(en.settings.ownerName).toBe(siteEn.settings.ownerName);
    expect(fr.settings.jobTitle).not.toBe(en.settings.jobTitle);
    expect((await getLegalPage('fr', 'cookie')).kind).toBe('cookie');
    expect((await getMessages('en')).common.close).toBe(messagesEn.common.close);
    expect(mocks.request).not.toHaveBeenCalled();
  });

  it('reads CONTENT_SNAPSHOT_DIR when CONTENT_SOURCE=snapshot', async () => {
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const { getSiteContent, getMessages } = await load();
    expect((await getSiteContent('en')).settings.ownerName).toBe(OVERRIDE_NAME);
    expect((await getMessages('en')).common.close).toBe('Fixture close');
  });

  it('rejects override messages whose key set differs from the snapshot', async () => {
    await writeFile(
      path.join(dir, 'messages.en.json'),
      JSON.stringify({ ...messagesEn, common: undefined }),
    );
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const { getMessages } = await load();
    await expect(getMessages('en')).rejects.toThrow(/invalid key set/);
  });
});

describe('content layer: contentful mode', () => {
  it('ignores CONTENT_SNAPSHOT_DIR and falls back to the bundled snapshot when Contentful fails', async () => {
    useContentful();
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    respondWith({ Site: new Error('boom delivery-secret'), LegalPages: legalFixture });
    const { getSiteContent } = await load();

    expect((await getSiteContent('en')).settings.ownerName).toBe(siteEn.settings.ownerName);
    expect(warn).toHaveBeenCalledExactlyOnceWith('[content] snapshot fallback', {
      locale: 'en',
      source: 'site',
      reason: 'Error',
    });
    expect(JSON.stringify(warn.mock.calls)).not.toContain('secret');
  });

  it('falls back when published content is incomplete (draft home page)', async () => {
    useContentful();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    respondWith({ Site: { ...siteFixture, homePage: null }, LegalPages: legalFixture });
    const { getSiteContent } = await load();
    expect((await getSiteContent('en')).home.hero.bio).toBe(siteEn.home.hero.bio);
    expect(mocks.request).toHaveBeenCalledWith(
      expect.anything(),
      { locale: 'en-US', defaultLocale: 'en-US', preview: false },
      { preview: false, tags: ['contentful', 'contentful:site'] },
    );
  });

  it('surfaces errors to editors in Draft Mode instead of falling back', async () => {
    useContentful();
    mocks.draft.isEnabled = true;
    respondWith({ Site: siteFixture, LegalPages: legalFixture });
    const { getSiteContent } = await load();
    await expect(getSiteContent('en')).rejects.toMatchObject({
      name: 'ContentMappingError',
      path: 'home.hero.featuredPhotograph',
    });
    expect(mocks.request).toHaveBeenCalledWith(
      expect.anything(),
      { locale: 'en-US', defaultLocale: 'en-US', preview: true },
      expect.objectContaining({ preview: true }),
    );
  });

  it('reads saved drafts on the local dev server without Draft Mode', async () => {
    useContentful();
    vi.stubEnv('NODE_ENV', 'development');
    respondWith({ LegalPages: legalFixture });
    const { getLegalPage } = await load();
    await getLegalPage('en', 'privacy');
    expect(mocks.request).toHaveBeenCalledWith(
      expect.anything(),
      { locale: 'en-US', preview: true },
      expect.objectContaining({ preview: true }),
    );
  });

  it('never previews in a production server outside Draft Mode', async () => {
    useContentful();
    vi.stubEnv('NODE_ENV', 'production');
    respondWith({ LegalPages: legalFixture });
    const { getLegalPage } = await load();
    await getLegalPage('en', 'privacy');
    expect(mocks.request).toHaveBeenCalledWith(
      expect.anything(),
      { locale: 'en-US', preview: false },
      expect.objectContaining({ preview: false }),
    );
  });

  it('serves a published legal page even when site content falls back', async () => {
    useContentful();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    respondWith({ Site: new Error('down'), LegalPages: legalFixture });
    const { getSiteContent, getLegalPage } = await load();

    expect((await getSiteContent('en')).settings.ownerName).toBe(siteEn.settings.ownerName);
    const cms = legalFixture.legalPageCollection.items.find((item) => item.kind === 'privacy');
    expect((await getLegalPage('en', 'privacy')).title).toBe(cms?.title);
  });

  it('falls back to the snapshot copy of a single unpublished legal page', async () => {
    useContentful();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    respondWith({ LegalPages: { legalPageCollection: { items: [] } } });
    const { getLegalPage } = await load();

    expect(await getLegalPage('en', 'cookie')).toEqual(siteEn.legal.cookie);
    expect(warn).toHaveBeenCalledWith('[content] snapshot fallback', {
      locale: 'en',
      source: 'legal',
      reason: 'ContentMappingError',
    });
  });

  it('uses CMS messages when valid and the snapshot dictionary when a key is missing', async () => {
    useContentful();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cms = { ...messagesEn, common: { ...messagesEn.common, close: 'CMS close' } };
    respondWith({ Messages: { translations: { messages: cms } } });
    expect((await (await load()).getMessages('en')).common.close).toBe('CMS close');

    vi.resetModules();
    const incomplete = Object.fromEntries(
      Object.entries(cms).filter(([namespace]) => namespace !== 'common'),
    );
    respondWith({ Messages: { translations: { messages: incomplete } } });
    expect((await (await load()).getMessages('en')).common.close).toBe(messagesEn.common.close);
  });
});
