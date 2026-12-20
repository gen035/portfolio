// @vitest-environment node
import type * as NextNavigation from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  enable: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));
vi.mock('next/cache', () => ({ revalidateTag: mocks.revalidateTag }));
vi.mock('next/headers', () => ({
  draftMode: async () => ({ enable: mocks.enable, disable: vi.fn() }),
}));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof NextNavigation>()),
  redirect: mocks.redirect,
}));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv('CONTENT_SOURCE', 'snapshot');
  vi.stubEnv('CONTENTFUL_REVALIDATION_SECRET', 'reval-secret');
  vi.stubEnv('CONTENTFUL_PREVIEW_SECRET', 'preview-secret');
});

async function revalidate(body: unknown, secret = 'reval-secret') {
  const { POST } = await import('./revalidate/route');
  return POST(
    new Request('http://localhost/api/revalidate', {
      method: 'POST',
      headers: { 'x-revalidation-secret': secret, 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

const entry = (type: string, contentType?: string) => ({
  sys: { type, ...(contentType ? { contentType: { sys: { id: contentType } } } : {}) },
});

describe('POST /api/revalidate', () => {
  it('rejects a wrong secret with 401 and revalidates nothing', async () => {
    const response = await revalidate(entry('Entry', 'photograph'), 'nope');
    expect(response.status).toBe(401);
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it('rejects a malformed body with 400', async () => {
    expect((await revalidate('{not json')).status).toBe(400);
    expect((await revalidate({ sys: { type: 'ContentType' } })).status).toBe(400);
  });

  it.each([
    [entry('Entry', 'photograph'), 'contentful:site', 'max'],
    [entry('DeletedEntry', 'legalPage'), 'contentful:legal', { expire: 0 }],
    [entry('Entry', 'translations'), 'contentful:messages', 'max'],
    [entry('Entry', 'siteSettings'), 'contentful', 'max'],
    [entry('Asset'), 'contentful', 'max'],
    [entry('DeletedAsset'), 'contentful', { expire: 0 }],
  ])('%j → revalidateTag(%s, %j)', async (body, tag, profile) => {
    const response = await revalidate(body);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: [tag] });
    expect(mocks.revalidateTag).toHaveBeenCalledExactlyOnceWith(tag, profile);
  });
});

describe('GET /api/draft', () => {
  const draft = async (query: string) => {
    const { GET } = await import('./draft/route');
    return GET(new Request(`http://localhost/api/draft?${query}`));
  };

  it('rejects a wrong or missing secret with 401', async () => {
    expect((await draft('secret=nope&locale=fr')).status).toBe(401);
    expect((await draft('locale=fr')).status).toBe(401);
    expect(mocks.enable).not.toHaveBeenCalled();
  });

  it('enables Draft Mode and redirects to the localized page', async () => {
    await expect(draft('secret=preview-secret&locale=fr&path=/cookie-policy')).rejects.toThrow(
      'REDIRECT /fr/politique-de-temoins',
    );
    expect(mocks.enable).toHaveBeenCalledOnce();
  });
});
