import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ContactSection } from '@/components/sections/ContactSection';
import { EngineeringSection } from '@/components/sections/EngineeringSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { PhotographySection } from '@/components/sections/PhotographySection';
import { siteConfig, type SectionId } from '@/config/site';
import type { AppLocale } from '@/i18n/routing';
import { getSiteContent } from '@/lib/content';
import { profilePageJsonLd, serializeJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

/** Section numbers follow their order in siteConfig.sections (01, 02, 03). */
const sectionIndex = (id: SectionId) => siteConfig.sections.indexOf(id) + 1;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { settings, home } = await getSiteContent(locale);
  return buildMetadata({
    locale,
    pathname: '/',
    seo: home.seo,
    siteName: settings.ownerName,
    type: 'profile',
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const content = await getSiteContent(locale);
  const { settings, home } = content;

  return (
    <>
      <script
        type="application/ld+json"
        // Serialized with `<` escaped, so content cannot close the script element.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profilePageJsonLd(content, locale)) }}
      />
      <HeroSection hero={home.hero} resume={settings.resume} />
      <EngineeringSection index={sectionIndex('engineering')} engineering={home.engineering} />
      <PhotographySection index={sectionIndex('photography')} photography={home.photography} />
      <ContactSection index={sectionIndex('contact')} contact={home.contact} />
    </>
  );
}
