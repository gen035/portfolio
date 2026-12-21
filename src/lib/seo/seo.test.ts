// @vitest-environment node
import { describe, expect, it } from 'vitest';
import siteFr from '@/content/snapshot/site.fr.json';
import { ContentSnapshotSchema } from '@/types/content';
import { profilePageJsonLd, serializeJsonLd } from './jsonld';
import { buildMetadata } from './metadata';

const content = ContentSnapshotSchema.parse(siteFr);

describe('buildMetadata', () => {
  it('builds canonical and hreflang alternates for the French home page', () => {
    const metadata = buildMetadata({
      locale: 'fr',
      pathname: '/',
      seo: content.home.seo,
      siteName: content.settings.ownerName,
      type: 'profile',
    });
    expect(metadata.alternates?.canonical).toBe('https://www.gen-migneron.com/fr');
    expect(metadata.alternates?.languages).toEqual({
      'en-CA': 'https://www.gen-migneron.com/en',
      'fr-CA': 'https://www.gen-migneron.com/fr',
      'x-default': 'https://www.gen-migneron.com/en',
    });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it('uses localized legal slugs in alternates', () => {
    const metadata = buildMetadata({
      locale: 'en',
      pathname: '/cookie-policy',
      seo: content.legal.cookie.seo,
      siteName: content.settings.ownerName,
    });
    expect(metadata.alternates?.languages).toMatchObject({
      'fr-CA': 'https://www.gen-migneron.com/fr/politique-de-temoins',
    });
  });

  it('honours noIndex', () => {
    const metadata = buildMetadata({
      locale: 'en',
      pathname: '/',
      seo: { ...content.home.seo, noIndex: true },
      siteName: 'x',
    });
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});

describe('profilePageJsonLd', () => {
  it('serializes without a raw "<" even when content contains markup', () => {
    const hostile = {
      ...content,
      settings: { ...content.settings, jobTitle: '</script><script>alert(1)</script>' },
    };
    const json = serializeJsonLd(profilePageJsonLd(hostile, 'fr'));
    expect(json).not.toContain('<');
    expect(JSON.parse(json)['@graph'][1].jobTitle).toBe('</script><script>alert(1)</script>');
  });

  const withFeatured = (license: 'unsplash' | 'all-rights-reserved') => {
    const featured = content.home.hero.featuredPhotograph;
    return {
      ...content,
      home: {
        ...content.home,
        hero: {
          ...content.home.hero,
          featuredPhotograph: {
            ...featured,
            license,
            image: { ...featured.image, url: '/og.jpg' },
          },
        },
      },
    };
  };
  const featuredImage = (license: 'unsplash' | 'all-rights-reserved') =>
    profilePageJsonLd(withFeatured(license), 'fr')['@graph'].filter(
      (node) => node['@type'] === 'ImageObject',
    );

  it('lists the featured photo once and links images to the person', () => {
    const images = featuredImage('unsplash');
    expect(images).toHaveLength(1 + content.home.photography.photographs.length);
    expect(images[0]).toMatchObject({
      contentUrl: 'https://www.gen-migneron.com/og.jpg',
      creator: { '@id': 'https://www.gen-migneron.com/#person' },
      license: 'https://unsplash.com/license',
    });
  });

  it('claims no license for an all-rights-reserved photo', () => {
    expect(featuredImage('all-rights-reserved')[0]).not.toHaveProperty('license');
  });
});
