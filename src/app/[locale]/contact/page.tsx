import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ContactForm } from '@/components/forms/ContactForm';
import { ContactOpenTracker } from '@/components/forms/ContactOpenTracker';
import { Container } from '@/components/layout/Container';
import { RichText } from '@/components/ui/RichText';
import { routing, type AppLocale } from '@/i18n/routing';
import { getSiteContent } from '@/lib/content';
import { buildMetadata } from '@/lib/seo/metadata';
import './contact.scss';

type Props = { params: Promise<{ locale: AppLocale }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** No-JavaScript and direct-visit fallback for the contact drawer; never indexed. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  const { settings, home } = await getSiteContent(locale);
  return buildMetadata({
    locale,
    pathname: '/contact',
    siteName: settings.ownerName,
    seo: {
      title: `${t('dialogLabel')} — ${settings.ownerName}`.slice(0, 70),
      description: home.contact.body.slice(0, 160),
      noIndex: true,
    },
  });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { home } = await getSiteContent(locale);
  return (
    <Container className="contact-page">
      <ContactOpenTracker source="route" />
      <ContactForm
        heading={<RichText document={home.contact.heading} variant="inline" />}
        headingLevel={1}
        headingId="contact-heading"
        intro={home.contact.drawerIntro}
        successBody={home.contact.successBody}
      />
    </Container>
  );
}
