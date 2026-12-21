import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale, type AppPathname } from '@/i18n/routing';
import type { Seo } from '@/types/content';

const DEFAULT_OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630 } as const;

/** Absolute, locale-prefixed URL for an internal pathname (no trailing slash). */
export function absoluteUrl(locale: AppLocale, pathname: AppPathname): string {
  return `${siteConfig.url}${getPathname({ locale, href: pathname })}`;
}

/** hreflang alternates for every locale plus x-default (English). */
export function languageAlternates(pathname: AppPathname): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[siteConfig.htmlLang[locale]] = absoluteUrl(locale, pathname);
  }
  languages['x-default'] = absoluteUrl(routing.defaultLocale, pathname);
  return languages;
}

export function buildMetadata({
  locale,
  pathname,
  seo,
  siteName,
  type = 'website',
}: {
  locale: AppLocale;
  pathname: AppPathname;
  seo: Seo;
  siteName: string;
  type?: 'website' | 'profile';
}): Metadata {
  const url = absoluteUrl(locale, pathname);
  const image = seo.ogImage
    ? { url: seo.ogImage.url, width: seo.ogImage.width, height: seo.ogImage.height }
    : DEFAULT_OG_IMAGE;

  return {
    metadataBase: new URL(siteConfig.url),
    title: seo.title,
    description: seo.description,
    alternates: { canonical: url, languages: languageAlternates(pathname) },
    openGraph: {
      type,
      url,
      title: seo.title,
      description: seo.description,
      siteName,
      locale: siteConfig.ogLocale[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => siteConfig.ogLocale[other]),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: [image.url],
    },
    robots: { index: !seo.noIndex, follow: true },
  };
}
