import type { z } from 'zod';
import {
  FocalPointSchema,
  LegalPageSchema,
  PhotographSchema,
  ProfessionalDetailSchema,
  SiteContentSchema,
  SocialLinkSchema,
  type ImageAsset,
  type LegalKind,
  type LegalPage,
  type Orientation,
  type SiteContent,
} from '@/types/content';
import type {
  ImageAssetFieldsFragment,
  LegalPagesQuery,
  PhotographFieldsFragment,
  SeoFieldsFragment,
  SiteQuery,
  SocialLinkFieldsFragment,
} from '../__generated__/graphql';

/** A required entry, field or reference is missing or invalid; `path` is the domain path. */
export class ContentMappingError extends Error {
  override name = 'ContentMappingError';

  constructor(readonly path: string) {
    super(`Missing or invalid content at ${path}`);
  }
}

const opt = <T>(value: T | null | undefined): T | undefined => value ?? undefined;

/** GraphQL returns absolute URLs; protocol-relative ones are normalized defensively. */
const absolute = (url: string) => (url.startsWith('//') ? `https:${url}` : url);

export function orientationOf(width: number, height: number): Orientation {
  const ratio = width / height;
  if (ratio > 1.05) return 'landscape';
  if (ratio < 0.95) return 'portrait';
  return 'square';
}

function image(asset: ImageAssetFieldsFragment | null | undefined): ImageAsset | undefined {
  if (!asset?.url || !asset.width || !asset.height || !asset.contentType) return undefined;
  return {
    url: absolute(asset.url),
    width: asset.width,
    height: asset.height,
    contentType: asset.contentType,
  };
}

function seo(raw: SeoFieldsFragment | null | undefined) {
  if (!raw) return undefined;
  return {
    title: opt(raw.title),
    description: opt(raw.description),
    ogImage: image(raw.ogImage),
    noIndex: raw.noIndex ?? false,
  };
}

function socialLink(raw: SocialLinkFieldsFragment) {
  return { id: raw.sys.id, platform: opt(raw.platform), label: opt(raw.label), url: opt(raw.url) };
}

/** The photo file for this locale, or the default-locale file when an editor uploaded only one. */
function photoImage(raw: PhotographFieldsFragment['image']): ImageAsset | undefined {
  if (!raw) return undefined;
  return (
    image(raw) ??
    image({
      url: raw.defaultUrl,
      width: raw.defaultWidth,
      height: raw.defaultHeight,
      contentType: raw.defaultContentType,
    })
  );
}

export function photograph(raw: PhotographFieldsFragment | null | undefined) {
  if (!raw) return undefined;
  const asset = photoImage(raw.image);
  return {
    id: raw.sys.id,
    title: opt(raw.title),
    altText: opt(raw.altText),
    description: opt(raw.description),
    location: opt(raw.location),
    year: opt(raw.year),
    image: asset,
    orientation: asset ? orientationOf(asset.width, asset.height) : undefined,
    layoutVariant: opt(raw.layoutVariant),
    crop: raw.crop ?? false,
    focalPoint: FocalPointSchema.safeParse(raw.focalPoint).data,
    externalUrl: opt(raw.externalUrl),
    license: opt(raw.license),
  };
}

/**
 * Collection items that are null (unresolvable links) or invalid are dropped with a warning that
 * names the path only; the page renders without them.
 */
function validItems<T>(
  path: string,
  items: readonly unknown[] | undefined,
  schema: z.ZodType<T>,
): T[] {
  const kept: T[] = [];
  (items ?? []).forEach((item, index) => {
    const result = schema.safeParse(item);
    if (result.success) kept.push(result.data);
    else if (item !== undefined) console.warn('[content] dropped invalid item', `${path}.${index}`);
  });
  return kept;
}

const nonNull = <T>(value: T | null): value is T => value !== null;

const calendarDate = (value: string | null | undefined) => value?.slice(0, 10);

/** One validated legal page; throws ContentMappingError(`legal.<kind>`) if missing or invalid. */
export function mapLegalPage(legal: LegalPagesQuery, kind: LegalKind): LegalPage {
  const page = (legal.legalPageCollection?.items ?? [])
    .filter(nonNull)
    .find((item) => item.kind === kind);
  const result = LegalPageSchema.safeParse(
    page && {
      kind: opt(page.kind),
      title: opt(page.title),
      body: opt(page.body?.json),
      effectiveDate: calendarDate(page.effectiveDate),
      revisedDate: calendarDate(page.revisedDate),
      seo: seo(page.seo),
    },
  );
  if (!result.success) throw new ContentMappingError(`legal.${kind}`);
  return result.data;
}

/** Maps the site query to the validated domain model; throws ContentMappingError. */
export function mapSiteContent(site: SiteQuery): SiteContent {
  const settings = site.siteSettings;
  const home = site.homePage;

  const raw = {
    settings: settings && {
      ownerName: opt(settings.ownerName),
      jobTitle: opt(settings.jobTitle),
      resume: settings.resume?.url
        ? { url: absolute(settings.resume.url), fileName: opt(settings.resume.fileName) }
        : undefined,
      socialLinks: validItems(
        'settings.socialLinks',
        settings.socialLinksCollection?.items.filter(nonNull).map(socialLink),
        SocialLinkSchema,
      ),
      defaultSeo: seo(settings.defaultSeo),
    },
    home: home && {
      seo: seo(home.seo),
      hero: home.hero && {
        location: opt(home.hero.location),
        coordinates: opt(home.hero.coordinates),
        heading: opt(home.hero.heading?.json),
        bio: opt(home.hero.bio),
        resumeLabel: opt(home.hero.resumeLabel),
        photographyLinkLabel: opt(home.hero.photographyLinkLabel),
        featuredPhotograph: photograph(home.hero.featuredPhotograph),
      },
      engineering: home.engineering && {
        heading: opt(home.engineering.heading),
        intro: opt(home.engineering.intro?.json),
        details: validItems(
          'home.engineering.details',
          home.engineering.detailsCollection?.items.filter(nonNull).map((detail) => ({
            id: detail.sys.id,
            label: opt(detail.label),
            values: (detail.values ?? []).filter(nonNull),
            url: opt(detail.url),
          })),
          ProfessionalDetailSchema,
        ),
      },
      photography: home.photography && {
        heading: opt(home.photography.heading),
        intro: opt(home.photography.intro?.json),
        links: validItems(
          'home.photography.links',
          home.photography.linksCollection?.items.filter(nonNull).map(socialLink),
          SocialLinkSchema,
        ),
        photographs: validItems(
          'home.photography.photographs',
          home.photography.photographsCollection?.items.filter(nonNull).map(photograph),
          PhotographSchema,
        ),
      },
      contact: home.contact && {
        heading: opt(home.contact.heading?.json),
        body: opt(home.contact.body),
        drawerIntro: opt(home.contact.drawerIntro),
        successBody: opt(home.contact.successBody),
      },
    },
  };

  const result = SiteContentSchema.safeParse(raw);
  if (!result.success) {
    throw new ContentMappingError(result.error.issues[0]?.path.join('.') || '(root)');
  }
  return result.data;
}
