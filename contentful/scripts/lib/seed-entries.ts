import type { Messages } from 'next-intl';
import type { ContentSnapshot, LegalPage, Seo, SocialLink } from '@/types/content';
import { assetLink, entryLink, localized, single, type EntrySpec } from './fields';

export const RESUME_ASSET_ID = 'resume';

/** Entries left as drafts for owner review (O4) or until photos are imported (O7). */
export const DRAFT_ENTRY_IDS: Readonly<Record<string, true>> = {
  'legal-privacy': true,
  'legal-cookie': true,
  heroSection: true,
  photographySection: true,
  homePage: true,
};

function assertSameIds(what: string, en: readonly { id: string }[], fr: readonly { id: string }[]) {
  const enIds = en.map((item) => item.id).join(',');
  const frIds = fr.map((item) => item.id).join(',');
  if (enIds !== frIds) {
    throw new Error(`Snapshot ${what} differ between locales: [${enIds}] vs [${frIds}]`);
  }
}

function seoEntry(id: string, en: Seo, fr: Seo): EntrySpec {
  return {
    id,
    contentTypeId: 'seo',
    fields: {
      internalName: single(`SEO: ${id.replace(/^seo-/, '')}`),
      title: localized(en.title, fr.title),
      description: localized(en.description, fr.description),
      noIndex: single(en.noIndex),
    },
  };
}

function socialEntry(link: SocialLink): EntrySpec {
  return {
    id: link.id,
    contentTypeId: 'socialLink',
    fields: {
      internalName: single(`Social: ${link.label}`),
      platform: single(link.platform),
      label: single(link.label),
      url: single(link.url),
    },
  };
}

function legalEntry(en: LegalPage, fr: LegalPage): EntrySpec {
  return {
    id: `legal-${en.kind}`,
    contentTypeId: 'legalPage',
    fields: {
      internalName: single(`Legal: ${en.title}`),
      kind: single(en.kind),
      title: localized(en.title, fr.title),
      body: localized(en.body, fr.body),
      effectiveDate: single(en.effectiveDate),
      revisedDate: single(en.revisedDate),
      seo: single(entryLink(`seo-${en.kind}`)),
    },
  };
}

/**
 * Maps the bilingual snapshot to Contentful entries with fixed IDs, in dependency order.
 * Photographs are not seeded (local placeholder images): `heroSection.featuredPhotograph` and
 * `photographySection.photographs` are filled by `cf:import-photos`.
 */
export function buildSeedEntries(
  en: ContentSnapshot,
  fr: ContentSnapshot,
  messages: { en: Messages; fr: Messages },
): EntrySpec[] {
  const { settings, home } = en;
  assertSameIds('social links', settings.socialLinks, fr.settings.socialLinks);
  assertSameIds('professional details', home.engineering.details, fr.home.engineering.details);
  assertSameIds('photography links', home.photography.links, fr.home.photography.links);

  const socials = new Map(
    [...settings.socialLinks, ...home.photography.links].map((link) => [link.id, link]),
  );

  const details = home.engineering.details.map((detail, index): EntrySpec => {
    const frDetail = fr.home.engineering.details[index] ?? detail;
    return {
      id: detail.id,
      contentTypeId: 'professionalDetail',
      fields: {
        internalName: single(`Detail: ${detail.label}`),
        label: localized(detail.label, frDetail.label),
        values: localized(detail.values, frDetail.values),
        ...(detail.url ? { url: single(detail.url) } : {}),
      },
    };
  });

  return [
    ...[...socials.values()].map(socialEntry),
    seoEntry('seo-default', settings.defaultSeo, fr.settings.defaultSeo),
    seoEntry('seo-home', home.seo, fr.home.seo),
    seoEntry('seo-privacy', en.legal.privacy.seo, fr.legal.privacy.seo),
    seoEntry('seo-cookie', en.legal.cookie.seo, fr.legal.cookie.seo),
    {
      id: 'siteSettings',
      contentTypeId: 'siteSettings',
      fields: {
        internalName: single('Site settings'),
        ownerName: single(settings.ownerName),
        jobTitle: localized(settings.jobTitle, fr.settings.jobTitle),
        resume: localized(assetLink(RESUME_ASSET_ID), assetLink(RESUME_ASSET_ID)),
        socialLinks: single(settings.socialLinks.map((link) => entryLink(link.id))),
        defaultSeo: single(entryLink('seo-default')),
      },
    },
    ...details,
    {
      id: 'heroSection',
      contentTypeId: 'heroSection',
      fields: {
        internalName: single('Home: hero'),
        location: localized(home.hero.location, fr.home.hero.location),
        coordinates: single(home.hero.coordinates),
        heading: localized(home.hero.heading, fr.home.hero.heading),
        bio: localized(home.hero.bio, fr.home.hero.bio),
        resumeLabel: localized(home.hero.resumeLabel, fr.home.hero.resumeLabel),
        photographyLinkLabel: localized(
          home.hero.photographyLinkLabel,
          fr.home.hero.photographyLinkLabel,
        ),
      },
    },
    {
      id: 'engineeringSection',
      contentTypeId: 'engineeringSection',
      fields: {
        internalName: single('Home: engineering'),
        heading: localized(home.engineering.heading, fr.home.engineering.heading),
        intro: localized(home.engineering.intro, fr.home.engineering.intro),
        details: single(details.map((detail) => entryLink(detail.id))),
      },
    },
    {
      id: 'photographySection',
      contentTypeId: 'photographySection',
      fields: {
        internalName: single('Home: photography'),
        heading: localized(home.photography.heading, fr.home.photography.heading),
        intro: localized(home.photography.intro, fr.home.photography.intro),
        links: single(home.photography.links.map((link) => entryLink(link.id))),
      },
    },
    {
      id: 'contactSection',
      contentTypeId: 'contactSection',
      fields: {
        internalName: single('Home: contact'),
        heading: localized(home.contact.heading, fr.home.contact.heading),
        body: localized(home.contact.body, fr.home.contact.body),
        drawerIntro: localized(home.contact.drawerIntro, fr.home.contact.drawerIntro),
        successBody: localized(home.contact.successBody, fr.home.contact.successBody),
      },
    },
    {
      id: 'homePage',
      contentTypeId: 'homePage',
      fields: {
        internalName: single('Home page'),
        hero: single(entryLink('heroSection')),
        engineering: single(entryLink('engineeringSection')),
        photography: single(entryLink('photographySection')),
        contact: single(entryLink('contactSection')),
        seo: single(entryLink('seo-home')),
      },
    },
    legalEntry(en.legal.privacy, fr.legal.privacy),
    legalEntry(en.legal.cookie, fr.legal.cookie),
    {
      id: 'translations',
      contentTypeId: 'translations',
      fields: {
        internalName: single('Translations'),
        messages: localized(messages.en, messages.fr),
      },
    },
  ];
}
