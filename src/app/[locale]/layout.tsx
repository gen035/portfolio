import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { AnalyticsLoader } from '@/components/analytics/AnalyticsLoader';
import { AnalyticsPageViews } from '@/components/analytics/AnalyticsPageViews';
import { ConsentProvider } from '@/components/consent/ConsentProvider';
import { CookieBanner } from '@/components/consent/CookieBanner';
import { CookiePreferences } from '@/components/consent/CookiePreferences';
import { CookiePreferencesButton } from '@/components/consent/CookiePreferencesButton';
import { ContactDialog } from '@/components/forms/ContactDialog';
import { ContactDialogProvider } from '@/components/forms/ContactDialogProvider';
import { ContactTrigger } from '@/components/forms/ContactTrigger';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SkipLink } from '@/components/layout/SkipLink';
import { RichText } from '@/components/ui/RichText';
import { siteConfig } from '@/config/site';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/lib/content';
import { themeInitScript } from '@/lib/theme/theme';
import '@/styles/globals.css';
import { fontVariables } from '@/styles/fonts';

/** Webhooks revalidate on publish; this daily regeneration recovers pages served from the snapshot. */
export const revalidate = 86400;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [{ settings, home }, t] = await Promise.all([
    getSiteContent(locale),
    getTranslations({ locale, namespace: 'navigation' }),
  ]);

  return (
    // The theme script sets data-theme on <html> before hydration.
    <html lang={siteConfig.htmlLang[locale]} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {/* Inherits locale, messages and time zone from src/i18n/request.ts. */}
        <NextIntlClientProvider>
          <ConsentProvider>
            <ContactDialogProvider>
              <SkipLink />
              {/* Early in reading order so keyboard users reach the choice first; shown at the bottom. */}
              <CookieBanner />
              <SiteHeader
                ownerName={settings.ownerName}
                contact={
                  <ContactTrigger source="navigation" className="navigation__link">
                    {t('contact')}
                  </ContactTrigger>
                }
              />
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
              <SiteFooter ownerName={settings.ownerName} socialLinks={settings.socialLinks}>
                <CookiePreferencesButton variant="footer" />
              </SiteFooter>
              <ContactDialog
                sectionIndex={siteConfig.sections.indexOf('contact') + 1}
                heading={<RichText document={home.contact.heading} variant="inline" />}
                intro={home.contact.drawerIntro}
                successBody={home.contact.successBody}
              />
              <CookiePreferences />
              <AnalyticsLoader />
              <AnalyticsPageViews />
            </ContactDialogProvider>
          </ConsentProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
