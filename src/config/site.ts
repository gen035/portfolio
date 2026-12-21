import { clientEnv } from './env';
import type { AppLocale } from '@/i18n/routing';

export const siteConfig = {
  url: clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ''),
  /** Fallback only (error pages when content fails entirely); the visible name comes from the CMS. */
  ownerName: 'Genevieve Perron Migneron',
  /** Home-screen label under the installed icon (web app manifest `short_name`). */
  appShortName: 'Gen',
  /** Contentful locale codes (space default en-US stores the Canadian English copy). */
  contentfulLocales: { en: 'en-US', fr: 'fr-CA' },
  htmlLang: { en: 'en-CA', fr: 'fr-CA' },
  ogLocale: { en: 'en_CA', fr: 'fr_CA' },
  timeZone: 'America/Toronto',
  sections: ['engineering', 'photography', 'contact'],
} as const satisfies {
  url: string;
  ownerName: string;
  appShortName: string;
  contentfulLocales: Record<AppLocale, string>;
  htmlLang: Record<AppLocale, string>;
  ogLocale: Record<AppLocale, string>;
  timeZone: string;
  sections: readonly string[];
};

export type SectionId = (typeof siteConfig.sections)[number];
