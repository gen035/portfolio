import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CookieInventory } from '@/components/consent/CookieInventory';
import { CookiePreferencesButton } from '@/components/consent/CookiePreferencesButton';
import { LegalPage } from '@/components/legal/LegalPage';
import { routing, type AppLocale } from '@/i18n/routing';
import { getLegalPage, getSiteContent } from '@/lib/content';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const [page, { settings }] = await Promise.all([
    getLegalPage(locale, 'cookie'),
    getSiteContent(locale),
  ]);
  return buildMetadata({
    locale,
    pathname: '/cookie-policy',
    seo: page.seo,
    siteName: settings.ownerName,
  });
}

/** Cookie policy body, then the registry-generated inventory and a working preferences control. */
export default async function CookiePolicyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <LegalPage page={await getLegalPage(locale, 'cookie')}>
      <CookieInventory />
      <CookiePreferencesButton variant="page" />
    </LegalPage>
  );
}
