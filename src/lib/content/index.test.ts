// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import messagesEn from '@/content/snapshot/messages.en.json';
import siteEn from '@/content/snapshot/site.en.json';

const OVERRIDE_NAME = 'Fixture Owner';

let dir: string;

beforeEach(async () => {
  vi.resetModules();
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

async function loadContent() {
  return import('./index');
}

describe('content layer (snapshot)', () => {
  it('returns parsed EN and FR content from the bundled snapshot', async () => {
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', '');
    const { getSiteContent, getLegalPage, getMessages } = await loadContent();

    const [en, fr] = await Promise.all([getSiteContent('en'), getSiteContent('fr')]);
    expect(en.settings.ownerName).toBe(siteEn.settings.ownerName);
    expect(fr.settings.jobTitle).not.toBe(en.settings.jobTitle);
    expect((await getLegalPage('fr', 'cookie')).kind).toBe('cookie');
    expect((await getMessages('en')).common.close).toBe(messagesEn.common.close);
  });

  it('reads CONTENT_SNAPSHOT_DIR when CONTENT_SOURCE=snapshot', async () => {
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const { getSiteContent, getMessages } = await loadContent();

    expect((await getSiteContent('en')).settings.ownerName).toBe(OVERRIDE_NAME);
    expect((await getMessages('en')).common.close).toBe('Fixture close');
  });

  it('ignores CONTENT_SNAPSHOT_DIR when CONTENT_SOURCE=contentful', async () => {
    vi.stubEnv('CONTENT_SOURCE', 'contentful');
    vi.stubEnv('CONTENTFUL_SPACE_ID', 'space');
    vi.stubEnv('CONTENTFUL_DELIVERY_TOKEN', 'token');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const { getSiteContent, getMessages } = await loadContent();

    expect((await getSiteContent('en')).settings.ownerName).toBe(siteEn.settings.ownerName);
    expect((await getMessages('en')).common.close).toBe(messagesEn.common.close);
  });

  it('rejects override messages whose key set differs from the snapshot', async () => {
    await writeFile(
      path.join(dir, 'messages.en.json'),
      JSON.stringify({ ...messagesEn, common: undefined }),
    );
    vi.stubEnv('CONTENT_SOURCE', 'snapshot');
    vi.stubEnv('CONTENT_SNAPSHOT_DIR', dir);
    const { getMessages } = await loadContent();

    await expect(getMessages('en')).rejects.toThrow(/invalid key set/);
  });
});
