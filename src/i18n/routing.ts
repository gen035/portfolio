import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'fr'],
  defaultLocale: 'en',
  localePrefix: 'always',
  // Explicit language choice persists through the URL; no NEXT_LOCALE cookie to disclose.
  localeCookie: false,
  pathnames: {
    '/': '/',
    '/contact': '/contact',
    '/privacy-policy': {
      en: '/privacy-policy',
      fr: '/politique-de-confidentialite',
    },
    '/cookie-policy': {
      en: '/cookie-policy',
      fr: '/politique-de-temoins',
    },
  },
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
