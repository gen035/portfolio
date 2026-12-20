import { setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { getSiteContent } from '@/lib/content';

export default async function HomePage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { settings } = await getSiteContent(locale);

  return (
    <main id="main">
      <h1>{settings.ownerName}</h1>
    </main>
  );
}
