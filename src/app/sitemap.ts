import type { MetadataRoute } from 'next';
import { absoluteUrl, languageAlternates } from '@/lib/seo/metadata';
import { routing, type AppPathname } from '@/i18n/routing';

// `/contact` is a no-JS fallback (noindex) and is intentionally excluded.
const INDEXED_PATHNAMES: readonly AppPathname[] = ['/', '/privacy-policy', '/cookie-policy'];

export default function sitemap(): MetadataRoute.Sitemap {
  return INDEXED_PATHNAMES.flatMap((pathname) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, pathname),
      changeFrequency: pathname === '/' ? ('monthly' as const) : ('yearly' as const),
      priority: pathname === '/' ? 1 : 0.3,
      alternates: { languages: languageAlternates(pathname) },
    })),
  );
}
