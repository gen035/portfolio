import { siteConfig } from '@/config/site';
import type { AppLocale } from '@/i18n/routing';
import type { Photograph, SiteContent } from '@/types/content';
import { absoluteUrl } from './metadata';

const UNSPLASH_LICENSE_URL = 'https://unsplash.com/license';

function absoluteAssetUrl(url: string): string {
  return url.startsWith('/') ? `${siteConfig.url}${url}` : url;
}

function imageObject(photo: Photograph, personId: string) {
  const place = [photo.location, photo.year].filter((part) => part !== undefined).join(', ');
  return {
    '@type': 'ImageObject',
    '@id': `${absoluteAssetUrl(photo.image.url)}#image`,
    contentUrl: absoluteAssetUrl(photo.image.url),
    width: photo.image.width,
    height: photo.image.height,
    name: photo.title,
    caption: place ? `${photo.title}, ${place}` : photo.title,
    description: photo.altText,
    creator: { '@id': personId },
    ...(photo.license === 'unsplash' ? { license: UNSPLASH_LICENSE_URL } : {}),
    ...(photo.externalUrl ? { url: photo.externalUrl } : {}),
  };
}

/** ProfilePage + Person + ImageObject graph for the home page. Only facts present in content. */
export function profilePageJsonLd(content: SiteContent, locale: AppLocale) {
  const pageUrl = absoluteUrl(locale, '/');
  const personId = `${siteConfig.url}/#person`;
  const { settings, home } = content;
  const featured = home.hero.featuredPhotograph;
  const photos = [featured, ...home.photography.photographs.filter((p) => p.id !== featured.id)];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#profile`,
        url: pageUrl,
        name: home.seo.title,
        description: home.seo.description,
        inLanguage: siteConfig.htmlLang[locale],
        mainEntity: { '@id': personId },
        primaryImageOfPage: { '@id': `${absoluteAssetUrl(featured.image.url)}#image` },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: settings.ownerName,
        jobTitle: settings.jobTitle,
        url: pageUrl,
        sameAs: settings.socialLinks.map((link) => link.url),
      },
      ...photos.map((photo) => imageObject(photo, personId)),
    ],
  };
}

/** JSON for a `<script type="application/ld+json">`; `<` is escaped so content cannot close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
