import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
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
    getLegalPage(locale, 'privacy'),
    getSiteContent(locale),
  ]);
  return buildMetadata({
    locale,
    pathname: '/privacy-policy',
    seo: page.seo,
    siteName: settings.ownerName,
  });
}

export default async function PrivacyPolicyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage page={await getLegalPage(locale, 'privacy')} />;
}
