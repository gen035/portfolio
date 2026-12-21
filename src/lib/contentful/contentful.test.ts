// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import messagesEn from '@/content/snapshot/messages.en.json';
import legalEn from './__fixtures__/legal.preview.en.json';
import siteEn from './__fixtures__/site.preview.en.json';
import siteFr from './__fixtures__/site.preview.fr.json';
import type { LegalPagesQuery, PhotographFieldsFragment, SiteQuery } from './__generated__/graphql';
import contentfulImageLoader from './image-loader';
import { validateMessages } from './mappers/messages';
import { ContentMappingError, mapLegalPage, mapSiteContent, orientationOf } from './mappers/site';
import { SiteQuery as SiteDocument } from './queries/site';

const site: SiteQuery = siteEn;
const legal: LegalPagesQuery = legalEn;

const noDefaultFile = {
  defaultUrl: null,
  defaultWidth: null,
  defaultHeight: null,
  defaultContentType: null,
};

const photo = (id: string, width: number, height: number, focalPoint: unknown = null) =>
  ({
    sys: { id },
    title: `Photo ${id}`,
    altText: `Alt ${id}`,
    description: null,
    location: null,
    year: 2019,
    layoutVariant: 'wide-start',
    crop: null,
    focalPoint,
    externalUrl: null,
    license: 'unsplash',
    image: {
      url: `https://images.ctfassets.net/x/${id}.jpg`,
      width,
      height,
      contentType: 'image/jpeg',
      ...noDefaultFile,
    },
  }) satisfies PhotographFieldsFragment;

/** Live preview fixture with the photo links the import script fills in. */
function withPhotos(items: (PhotographFieldsFragment | null)[]): SiteQuery {
  const home = site.homePage;
  if (!home?.hero || !home.photography) throw new Error('fixture lacks hero/photography');
  return {
    ...site,
    homePage: {
      ...home,
      hero: { ...home.hero, featuredPhotograph: photo('featured', 1200, 630) },
      photography: { ...home.photography, photographsCollection: { items } },
    },
  };
}

describe('mapSiteContent (live preview fixtures)', () => {
  it('rejects a hero without its required featured photograph', () => {
    expect(() => mapSiteContent(site)).toThrow(ContentMappingError);
    try {
      mapSiteContent(site);
    } catch (error) {
      expect(error).toMatchObject({ path: 'home.hero.featuredPhotograph' });
    }
  });

  it('rejects a missing home page (e.g. unpublished) at path "home"', () => {
    expect(() => mapSiteContent({ ...site, homePage: null })).toThrow(
      expect.objectContaining({ path: 'home' }),
    );
  });

  it('maps complete content, drops null gallery items and invalid focal points', () => {
    const content = mapSiteContent(
      withPhotos([photo('a', 800, 1000, { x: 2, y: 0.5 }), null, photo('b', 1000, 1000)]),
    );
    expect(content.home.photography.photographs.map((p) => p.id)).toEqual(['a', 'b']);
    expect(content.home.photography.photographs[0]).toMatchObject({ orientation: 'portrait' });
    expect(content.home.photography.photographs[0]?.focalPoint).toBeUndefined();
    expect(content.home.hero.featuredPhotograph.orientation).toBe('landscape');
    expect(content.settings.resume.url).toMatch(/^https:\/\/assets\.ctfassets\.net\/.+_en\.pdf$/);
    expect(content.home.engineering.details.length).toBeGreaterThan(0);
  });

  it('uses the default-locale photo file when the locale has none, and the locale file when it exists', () => {
    const defaults = {
      defaultUrl: 'https://images.ctfassets.net/x/default.jpg',
      defaultWidth: 1365,
      defaultHeight: 2048,
      defaultContentType: 'image/jpeg',
    };
    const englishOnly = {
      ...photo('en-only', 1, 1),
      image: { url: null, width: null, height: null, contentType: null, ...defaults },
    };
    const localized = {
      ...photo('localized', 1200, 800),
      image: { ...photo('localized', 1200, 800).image, ...defaults },
    };

    const content = mapSiteContent(withPhotos([englishOnly, localized]));
    const [first, second] = content.home.photography.photographs;
    expect(first?.image).toEqual({
      url: 'https://images.ctfassets.net/x/default.jpg',
      width: 1365,
      height: 2048,
      contentType: 'image/jpeg',
    });
    expect(first?.orientation).toBe('portrait');
    expect(second?.image.url).toBe('https://images.ctfassets.net/x/localized.jpg');
  });

  it('still drops a photo with no file in any locale', () => {
    const missing = {
      ...photo('missing', 1, 1),
      image: { url: null, width: null, height: null, contentType: null, ...noDefaultFile },
    };
    const content = mapSiteContent(withPhotos([missing, photo('ok', 1200, 800)]));
    expect(content.home.photography.photographs.map((item) => item.id)).toEqual(['ok']);
  });

  it('maps French content from the fr-CA response', () => {
    const fr = mapSiteContent({
      ...withPhotos([photo('a', 1200, 800)]),
      siteSettings: siteFr.siteSettings,
    });
    expect(fr.settings.jobTitle).toBe(siteFr.siteSettings?.jobTitle);
    expect(fr.settings.resume.fileName).toBe('genevieve_perron-migneron_fr.pdf');
  });
});

describe('mapLegalPage (live preview fixture)', () => {
  it('maps a legal page with calendar dates', () => {
    const page = mapLegalPage(legal, 'privacy');
    expect(page.kind).toBe('privacy');
    expect(page.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('rejects a missing page at its own path only', () => {
    expect(() => mapLegalPage({ legalPageCollection: { items: [] } }, 'cookie')).toThrow(
      expect.objectContaining({ path: 'legal.cookie' }),
    );
  });
});

describe('orientationOf', () => {
  it.each([
    [1200, 630, 'landscape'],
    [800, 1000, 'portrait'],
    [1000, 1000, 'square'],
    [1020, 1000, 'square'],
  ] as const)('%i×%i is %s', (width, height, expected) => {
    expect(orientationOf(width, height)).toBe(expected);
  });
});

describe('contentfulImageLoader', () => {
  it('requests WebP at the target width from the Images API and passes local files through', () => {
    expect(contentfulImageLoader({ src: 'https://images.ctfassets.net/a.jpg', width: 640 })).toBe(
      'https://images.ctfassets.net/a.jpg?w=640&q=75&fm=webp',
    );
    expect(contentfulImageLoader({ src: '/og.jpg', width: 640 })).toBe('/og.jpg');
  });
});

describe('validateMessages', () => {
  it('accepts the snapshot dictionary and rejects missing keys, empty or invalid ICU values', () => {
    expect(validateMessages(messagesEn, messagesEn, 'en-CA')).toBe(messagesEn);
    const missing = Object.fromEntries(
      Object.entries(messagesEn).filter(([namespace]) => namespace !== 'common'),
    );
    expect(validateMessages(missing, messagesEn, 'en-CA')).toBeNull();
    expect(
      validateMessages(
        { ...messagesEn, common: { ...messagesEn.common, close: ' ' } },
        messagesEn,
        'en-CA',
      ),
    ).toBeNull();
    expect(
      validateMessages(
        { ...messagesEn, footer: { ...messagesEn.footer, copyright: '© {year} {nom}' } },
        messagesEn,
        'en-CA',
      ),
    ).toBeNull();
    expect(
      validateMessages(
        { ...messagesEn, sections: { index: 'Section {number' } },
        messagesEn,
        'en-CA',
      ),
    ).toBeNull();
  });
});

describe('contentfulRequest', () => {
  afterEach(() => vi.unstubAllGlobals());

  async function request(body: unknown, { status = 200, preview = false } = {}) {
    vi.resetModules();
    vi.stubEnv('CONTENT_SOURCE', 'contentful');
    vi.stubEnv('CONTENTFUL_SPACE_ID', 'space');
    vi.stubEnv('CONTENTFUL_DELIVERY_TOKEN', 'delivery-secret');
    vi.stubEnv('CONTENTFUL_PREVIEW_TOKEN', 'preview-secret');
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response(JSON.stringify(body), { status }),
    );
    vi.stubGlobal('fetch', fetchMock);
    // Fresh module: serverEnv() caches the parsed environment.
    const { contentfulRequest } = await import('./client');
    const result = contentfulRequest(
      SiteDocument,
      { locale: 'en-US', defaultLocale: 'en-US', preview },
      {
        preview,
        tags: ['contentful', 'contentful:site'],
      },
    );
    return { result, fetchMock };
  }

  it('uses the tagged data cache for published content and no-store for preview', async () => {
    const published = await request({ data: site });
    await published.result;
    expect(published.fetchMock.mock.calls[0]?.[1]).toMatchObject({
      cache: 'force-cache',
      next: { tags: ['contentful', 'contentful:site'] },
      headers: { authorization: 'Bearer delivery-secret' },
    });
    const draft = await request({ data: site }, { preview: true });
    await draft.result;
    expect(draft.fetchMock.mock.calls[0]?.[1]).toMatchObject({
      cache: 'no-store',
      headers: { authorization: 'Bearer preview-secret' },
    });
  });

  it('tolerates unresolvable links but fails on other errors without leaking tokens', async () => {
    const partial = await request({
      data: site,
      errors: [{ message: 'x', extensions: { contentful: { code: 'UNRESOLVABLE_LINK' } } }],
    });
    await expect(partial.result).resolves.toEqual(site);

    const denied = await request({
      errors: [{ message: 'denied', extensions: { contentful: { code: 'ACCESS_TOKEN_INVALID' } } }],
    });
    await expect(denied.result).rejects.toThrow('GraphQL errors: ACCESS_TOKEN_INVALID');

    const failed = await request({}, { status: 500 });
    const error = await failed.result.catch((caught: unknown) => caught);
    expect(String(error)).toBe('ContentfulError: HTTP 500');
    expect(String(error)).not.toContain('secret');
  });
});
