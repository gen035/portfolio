import type { MetadataRoute } from 'next';
import { designTokens } from '@/config/design-tokens';
import { siteConfig } from '@/config/site';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/lib/content';

/** `/manifest.webmanifest`, linked from every page. Favicons are file conventions in this folder. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getSiteContent(routing.defaultLocale);
  return {
    name: settings.ownerName,
    short_name: siteConfig.appShortName,
    start_url: '/',
    display: 'standalone',
    theme_color: designTokens.color.paper,
    background_color: designTokens.color.paper,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
